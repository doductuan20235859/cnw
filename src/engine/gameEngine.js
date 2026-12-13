import { actions } from '../data/actions.js'
import { avatars, backgrounds } from '../data/characters.js'
import { japan } from '../data/countries.js'
import { campaign, goals, initialStats, jobs } from '../data/initialState.js'
import { events } from '../data/events.js'
import { actionError, adjustStats } from './actionSystem.js'
import { canSettleWeek } from './timeSystem.js'

export function createPlayer(draft) {
  const name = draft.name.trim()
  const avatar = avatars.find(({ id }) => id === draft.avatarId)
  const job = jobs.find(({ id }) => id === draft.jobId)
  const goal = goals.find(({ id }) => id === draft.goalId)
  if (name.length < 2 || name.length > 40 || !Number.isInteger(draft.age) || draft.age < 18 || draft.age > 65 || !avatar || !job || !goal || draft.countryId !== japan.id) return null
  const background = backgrounds.find(({ id }) => id === draft.backgroundId)
  return {
    player: { name, age: draft.age, gender: draft.gender, avatarId: avatar.id, backgroundId: background?.id },
    countryId: japan.id, jobId: job.id, goalId: goal.id,
    phase: 'PLAYING', week: 1, settledWeek: 0, ap: campaign.actionPoints,
    stats: adjustStats(initialStats, background?.stats ?? {}),
    finance: { money: campaign.initialMoney + (background?.money ?? 0), debt: campaign.initialDebt + (background?.debt ?? 0), remitted: 0 },
    logs: [{ week: 1, text: 'Đã đến Osaka và bắt đầu hành trình.' }],
    transactions: [], history: [], inventory: {}, uses: {}, itemUses: {}, eventHistory: [], pendingEvent: null, totalOvertime: 0,
  }
}

export function addLog(game, text) {
  return { ...game, logs: [{ week: game.week, text }, ...game.logs] }
}

function transact(game, title, amount) {
  if (amount === 0) return game
  return {
    ...game,
    finance: { ...game.finance, money: game.finance.money + amount },
    transactions: [{ week: game.week, title, amount }, ...game.transactions],
  }
}

function endGame(game, early = false) {
  const goal = goals.find(({ id }) => id === game.goalId)
  const achieved = goal.achieved(game)
  let title = 'Một chặng đường đáng nhớ'
  if (early) title = 'Trở về sớm'
  else if (achieved) title = goal.ending
  else if (game.finance.debt > 0) title = 'Gánh nặng chưa hết'
  return { ...game, phase: 'ENDED', pendingEvent: null, ending: { title, achieved, early } }
}

function checkHealth(game) {
  return game.stats.health === 0 ? endGame(game, true) : game
}

export function executeAction(game, id) {
  if (actionError(game, id)) return game
  const action = actions[id]
  const updated = {
    ...game,
    ap: game.ap - action.ap,
    stats: adjustStats(game.stats, action.stats ?? {}),
    uses: { ...game.uses, [id]: (game.uses[id] ?? 0) + 1 },
    totalOvertime: game.totalOvertime + Number(id === 'overtime'),
  }
  if (action.recovery) updated.inventory = { ...game.inventory, [id]: (game.inventory[id] ?? 0) + 1 }
  const title = action.recovery ? 'Mua ' + action.title.toLowerCase() : action.title
  return checkHealth(addLog(transact(updated, title, action.money ?? 0), title + ' · −' + action.ap + ' AP'))
}

export function useItem(game, id) {
  const item = actions[id]
  if (game.phase !== 'PLAYING' || !item?.recovery || !game.inventory[id] || (game.itemUses[id] ?? 0) >= 2) return game
  return addLog({
    ...game,
    inventory: { ...game.inventory, [id]: game.inventory[id] - 1 },
    itemUses: { ...game.itemUses, [id]: (game.itemUses[id] ?? 0) + 1 },
    stats: adjustStats(game.stats, item.recovery),
  }, 'Đã dùng ' + item.title.toLowerCase() + '.')
}

export function payDebt(game, amount) {
  if (game.phase !== 'PLAYING' || !Number.isSafeInteger(amount) || amount <= 0 || amount > Math.min(game.finance.money, game.finance.debt)) return game
  return addLog(transact({ ...game, finance: { ...game.finance, debt: game.finance.debt - amount } }, 'Trả nợ', -amount), 'Đã trả ' + amount.toLocaleString('vi-VN') + ' ¥ tiền nợ.')
}

export function remitMoney(game, amount) {
  if (game.phase !== 'PLAYING' || !Number.isSafeInteger(amount) || amount <= 0 || amount > game.finance.money || game.ap < 1 || game.uses.remittance) return game
  const increase = Math.min(8, Math.floor(amount / 5000))
  const updated = transact({
    ...game, ap: game.ap - 1, uses: { ...game.uses, remittance: 1 },
    finance: { ...game.finance, remitted: game.finance.remitted + amount },
    stats: adjustStats(game.stats, { familyRelationship: increase }),
  }, 'Gửi tiền về nhà', -amount)
  return addLog(updated, 'Đã gửi ' + amount.toLocaleString('vi-VN') + ' ¥ về nhà · −1 AP')
}

function chooseEvent(game, random) {
  const story = campaign.storyWeeks[game.week]
  if (story) return story
  if (game.week === 1 || random() >= 0.35) return null
  const pool = Object.keys(events).filter((id) => {
    const event = events[id]
    return !Object.values(campaign.storyWeeks).includes(id)
      && !game.eventHistory.some((entry) => entry.id === id && game.week - entry.week < 4)
      && game.stats.stress >= (event.minStress ?? 0) && game.stats.language >= (event.minLanguage ?? 0)
  })
  return pool[Math.floor(random() * pool.length)] ?? null
}

function advanceWeek(game) {
  const snapshot = { week: game.week, money: game.finance.money, debt: game.finance.debt }
  const updated = { ...game, history: [...game.history, snapshot] }
  if (game.week >= campaign.weeks) return endGame(updated)
  return addLog({
    ...updated, week: game.week + 1, ap: campaign.actionPoints, phase: 'PLAYING',
    uses: {}, itemUses: {}, pendingEvent: null,
  }, 'Bắt đầu tuần mới. Đã khôi phục điểm hành động.')
}

export function nextTurn(game, debtPayment = 0, random = Math.random) {
  if (!canSettleWeek(game)) return game
  const job = jobs.find(({ id }) => id === game.jobId)
  const highStress = game.stats.stress >= 80
  let updated = transact({ ...game, settledWeek: game.week }, 'Lương cơ bản', job.salary)
  const expenses = campaign.expenses.reduce((total, expense) => total + expense.amount, 0)
  const paid = Math.min(updated.finance.money, expenses)
  updated = transact(updated, 'Sinh hoạt phí', -paid)
  const shortfall = expenses - paid
  if (shortfall) updated = addLog({
    ...updated, finance: { ...updated.finance, debt: updated.finance.debt + shortfall },
  }, 'Chi phí còn thiếu được chuyển thành nợ khẩn cấp.')
  const payable = Math.min(debtPayment, updated.finance.money, updated.finance.debt)
  updated = payDebt(updated, payable)
  updated = addLog({
    ...updated, stats: adjustStats(updated.stats, {
      energy: 30, health: (highStress ? -8 : -2) + (job.weeklyHealth ?? 0),
      happiness: highStress ? -6 : -1, stress: 5 + (job.weeklyStress ?? 0) + (shortfall ? 5 : 0), jobSkill: 1,
    }),
  }, 'Đã tổng kết tuần: nhận lương và thanh toán chi phí sinh hoạt.')
  if (updated.stats.health === 0) return endGame(updated, true)
  const pendingEvent = chooseEvent(updated, random)
  if (pendingEvent) return { ...updated, phase: 'EVENT_PENDING', pendingEvent }
  return advanceWeek(updated)
}

export function resolveEvent(game, index) {
  if (game.phase !== 'EVENT_PENDING') return game
  const event = events[game.pendingEvent]
  const choice = event.choices[index]
  if (!choice || game.finance.money + choice.money < 0 || game.stats.energy + (choice.stats.energy ?? 0) < 0) return game
  const updated = addLog(transact({
    ...game, stats: adjustStats(game.stats, choice.stats),
    finance: { ...game.finance, remitted: game.finance.remitted + choice.remitted },
    eventHistory: [...game.eventHistory, { id: game.pendingEvent, week: game.week, choice: choice.label }],
    pendingEvent: null,
  }, event.title, choice.money), event.title + ' · ' + choice.label)
  return updated.stats.health === 0 ? endGame(updated, true) : advanceWeek(updated)
}

export function endEarly(game) {
  return game.phase === 'PLAYING' ? endGame(addLog(game, 'Đã chọn kết thúc hành trình sớm.'), true) : game
}
