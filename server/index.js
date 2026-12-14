import { start } from './start.js'

await start(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/xkld_simulator')
