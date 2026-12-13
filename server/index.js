import mongoose from 'mongoose'
import { app } from './app.js'
import { GameSave, Session, User } from './models.js'

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/xkld_simulator'
const port = Number(process.env.API_PORT || 3001)
const host = process.env.API_HOST || '127.0.0.1'

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  await Promise.all([GameSave.init(), Session.init(), User.init()])
  const server = app.listen(port, host, () => {
    console.log('XKLĐ Simulator API running on http://' + host + ':' + port)
  })
  server.on('error', async (error) => {
    console.error('Could not start API:', error.code ?? error.name)
    await mongoose.disconnect()
    process.exitCode = 1
  })
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(() => mongoose.disconnect()))
  }
} catch (error) {
  console.error('Could not connect MongoDB or initialize collections:', error.code ?? error.name)
  await mongoose.disconnect()
  process.exitCode = 1
}
