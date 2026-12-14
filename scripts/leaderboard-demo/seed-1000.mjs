import { randomBytes, scryptSync } from 'node:crypto'
import mongoose from 'mongoose'
import { buildLeaderboardPipeline, scoreJourney } from '../../server/leaderboard.js'
import { Journey, User } from '../../server/models.js'
import { initialLotus, lotusState } from '../../shared/lotus.js'

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/xkld_leaderboard_bench'
const userCount = Number(process.env.SEED_USERS || 1000)

await mongoose.connect(uri)
try {
  await Promise.all([User.init(), Journey.init()])
  await Promise.all([User.deleteMany({ email: /@bench\.test$/ }), Journey.deleteMany({ 'player.name': /^Bench / })])

  const salt = randomBytes(16)
  const hash = salt.toString('hex') + ':' + scryptSync('benchmark-password-123', salt, 64).toString('hex')

  const userDocs = Array.from({ length: userCount }, (_, i) => ({
    name: i < 5 ? 'Nguyễn Văn Trùng' : `Lao động #${i + 1}`,
    email: `bench_${i + 1}@bench.test`,
    passwordHash: hash,
  }))
  const insertedUsers = await User.insertMany(userDocs)

  const journeyDocs = []
  const baseTime = Date.now() - 30 * 24 * 60 * 60 * 1000
  for (let i = 0; i < insertedUsers.length; i++) {
    const user = insertedUsers[i]
    const slots = 2 + (i % 3) // 2..4 journeys per account
    for (let s = 0; s < slots; s++) {
      const state = initialLotus()
      state.run.challenge = true
      state.run.week = 1 + ((i * 3 + s * 5) % 25)
      state.run.left = (i + s * 7) % 20
      state.farm.money = 1000 + ((i * 937 + s * 3100) % 180000)
      state.bank.paid = ((i * 541 + s * 4000) % 500000)
      state.farm.health = 20 + ((i + s * 13) % 81)
      state.stress = (i * 7 + s * 11) % 90
      const scored = scoreJourney(state)
      journeyDocs.push({
        userId: user._id,
        revision: 2,
        player: { name: `Bench ${i + 1}-${s + 1}`, age: 22, avatarId: 'minh' },
        state: lotusState(state),
        best: scored ? { ...scored, achievedAt: new Date(baseTime + (i * 10 + s) * 1000) } : null,
      })
    }
  }
  await Journey.insertMany(journeyDocs)

  const explain = await Journey.aggregate(buildLeaderboardPipeline({ page: 1, limit: 20 })).explain('executionStats')
  const stage = explain?.stages?.[0]?.$cursor?.executionStats
  console.log(`Seeded ${insertedUsers.length} users and ${journeyDocs.length} journeys in ${uri}`)
  if (stage) {
    console.log(`explain: executionTimeMillis=${stage.executionTimeMillis}, totalKeysExamined=${stage.totalKeysExamined}, totalDocsExamined=${stage.totalDocsExamined}`)
  }
} finally {
  await mongoose.disconnect()
}
