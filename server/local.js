import { start } from './start.js'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { MongoMemoryServer } from 'mongodb-memory-server-core'

// Local development only. Reuse the WiredTiger files between restarts.
const dbPath=resolve('.mongo-local')
await mkdir(dbPath,{recursive:true})
const database=await MongoMemoryServer.create({
  instance:{ip:'127.0.0.1',dbPath,storageEngine:'wiredTiger'},
})
await start(database.getUri('xkld_simulator'),()=>database.stop({doCleanup:false}))
