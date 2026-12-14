import mongoose from 'mongoose'
import { backfillLeaderboard } from './leaderboard.js'
import { Journey } from './models.js'

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/xkld_simulator'

await mongoose.connect(uri)
try {
  await Journey.init()
  const { scanned, updated } = await backfillLeaderboard(Journey)
  console.log(`Backfill completed: scanned=${scanned}, updated=${updated}`)
} finally {
  await mongoose.disconnect()
}
