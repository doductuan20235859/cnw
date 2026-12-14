import { Router } from 'express'
import { accountFrom } from './auth.js'
import { Journey } from './models.js'

export const TURNS_PER_WEEK = 20
export const DAYS_PER_WEEK = 7
export const MAX_LIMIT = 50
export const DEFAULT_LIMIT = 20

const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v)
const clamp = (v, min, max) => Math.min(max, Math.max(min, Math.floor(v)))

export function computeDays(week, left) {
  if (!isFiniteNumber(week) || !isFiniteNumber(left)) return null
  const w = Math.floor(week)
  if (w < 1) return null
  const l = clamp(left, 0, TURNS_PER_WEEK)
  return (w - 1) * DAYS_PER_WEEK + Math.floor(((TURNS_PER_WEEK - l) * DAYS_PER_WEEK) / TURNS_PER_WEEK)
}

export function scoreJourney(state, options = {}) {
  if (!state || typeof state !== 'object') return null
  const { run, farm, bank } = state
  if (!run || typeof run !== 'object' || !farm || typeof farm !== 'object' || !bank || typeof bank !== 'object') {
    return null
  }
  if (run.challenge !== true && options.wasChallenge !== true) return null

  const { week, left } = run
  if (!isFiniteNumber(week) || !isFiniteNumber(left)) return null
  const w = Math.floor(week)
  if (w < 1) return null
  const l = clamp(left, 0, TURNS_PER_WEEK)
  // Must have used at least one turn in Challenge mode.
  if (w === 1 && l >= TURNS_PER_WEEK) return null

  if (
    !isFiniteNumber(farm.money) ||
    !isFiniteNumber(bank.paid) ||
    !isFiniteNumber(farm.health) ||
    !isFiniteNumber(state.stress)
  ) {
    return null
  }

  const money = Math.max(0, Math.floor(farm.money))
  const paid = Math.max(0, Math.floor(bank.paid))
  const health = clamp(farm.health, 0, 100)
  const stress = clamp(state.stress, 0, 100)
  const days = computeDays(w, l)
  if (days === null) return null

  const score = Math.floor(money / 100) + days * 10 + Math.floor(paid / 100) + health + (100 - stress)
  return { score, money, days, paid, health, stress }
}

export function nextBest(currentBest, state, now = new Date(), options = {}) {
  const candidate = scoreJourney(state, options)
  if (!candidate) return currentBest ?? null
  if (!currentBest || typeof currentBest.score !== 'number' || candidate.score > currentBest.score) {
    return { ...candidate, achievedAt: now }
  }
  return currentBest
}

export function parsePagination(query = {}) {
  const rawPage = query.page
  const rawLimit = query.limit

  let page = 1
  if (rawPage !== undefined && rawPage !== '') {
    if (typeof rawPage !== 'string' || !/^[1-9]\d*$/.test(rawPage)) return null
    page = Number(rawPage)
    if (!Number.isSafeInteger(page) || page > 100000) return null
  }

  let limit = DEFAULT_LIMIT
  if (rawLimit !== undefined && rawLimit !== '') {
    if (typeof rawLimit !== 'string' || !/^[1-9]\d*$/.test(rawLimit)) return null
    limit = Number(rawLimit)
    if (!Number.isSafeInteger(limit) || limit > MAX_LIMIT) return null
  }

  return { page, limit }
}

export function buildLeaderboardPipeline({ page, limit, userId = null }) {
  const skip = (page - 1) * limit
  const projectRow = [
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 0,
        rank: 1,
        name: { $ifNull: ['$user.name', 'Người chơi'] },
        score: '$best.score',
        money: '$best.money',
        days: '$best.days',
        paid: '$best.paid',
        health: '$best.health',
        stress: '$best.stress',
        isMe: userId ? { $eq: ['$_id', userId] } : { $literal: false },
      },
    },
  ]

  const facet = {
    total: [{ $count: 'count' }],
    items: [{ $skip: skip }, { $limit: limit }, ...projectRow],
  }

  if (userId) {
    facet.me = [{ $match: { _id: userId } }, ...projectRow]
  }

  return [
    { $match: { 'best.score': { $type: 'number' } } },
    { $sort: { userId: 1, 'best.score': -1, 'best.achievedAt': 1, _id: 1 } },
    { $group: { _id: '$userId', best: { $first: '$best' } } },
    {
      $addFields: {
        sortKey: {
          negScore: { $subtract: [0, '$best.score'] },
          achievedAt: '$best.achievedAt',
          userId: '$_id',
        },
      },
    },
    {
      $setWindowFields: {
        sortBy: { sortKey: 1 },
        output: { rank: { $documentNumber: {} } },
      },
    },
    { $facet: facet },
  ]
}

export async function queryLeaderboard({ page = 1, limit = DEFAULT_LIMIT, userId = null } = {}, JourneyModel = Journey) {
  const pipeline = buildLeaderboardPipeline({ page, limit, userId })
  const [result] = await JourneyModel.aggregate(pipeline)
  const total = result?.total?.[0]?.count ?? 0
  const items = result?.items ?? []
  const me = userId ? (result?.me?.[0] ?? null) : null
  return { items, page, limit, total, me }
}

export async function backfillLeaderboard(JourneyModel = Journey) {
  const cursor = JourneyModel.find({
    best: null,
    'state.run.challenge': true,
  }).select('_id state updatedAt createdAt').lean().cursor()

  let scanned = 0
  let updated = 0
  for await (const doc of cursor) {
    scanned++
    const scored = scoreJourney(doc.state)
    if (!scored) continue
    const achievedAt = doc.updatedAt ?? doc.createdAt ?? new Date()
    const res = await JourneyModel.updateOne(
      { _id: doc._id, best: null },
      { $set: { best: { ...scored, achievedAt } } },
    )
    if (res.modifiedCount > 0) updated++
  }
  return { scanned, updated }
}

export const leaderboardRoutes = Router()

leaderboardRoutes.get('/', async (req, res) => {
  const paging = parsePagination(req.query)
  if (!paging) {
    return res.status(400).json({ message: 'Tham số page hoặc limit không hợp lệ (page >= 1, 1 <= limit <= 50).' })
  }
  const user = await accountFrom(req)
  const data = await queryLeaderboard({ ...paging, userId: user?._id ?? null })
  res.json(data)
})
