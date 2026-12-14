import cookieParser from 'cookie-parser'
import express from 'express'
import mongoose from 'mongoose'
import { authRoutes } from './auth.js'
import { journeys } from './journeys.js'
import { leaderboardRoutes } from './leaderboard.js'
import { saveRoutes } from './saves.js'

export const app = express()
const production = process.env.NODE_ENV === 'production'

app.disable('x-powered-by')
// Trust exactly one proxy (Cloudflare Tunnel), so a client cannot forge its own IP.
if (production) app.set('trust proxy', 1)
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  res.set('X-Content-Type-Options', 'nosniff')
  // Browser requests with this header must pass CORS preflight across origins.
  if (['POST', 'PUT', 'DELETE'].includes(req.method) && req.get('X-XKLD-Client') !== 'web') {
    return res.status(403).json({ message: 'Yêu cầu sửa dữ liệu phải đến từ ứng dụng.' })
  }
  next()
})
app.use('/api', express.json({ limit: '16kb' }), cookieParser())
app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1
  res.status(connected ? 200 : 503).json({ database: connected ? 'connected' : 'disconnected' })
})
app.use('/api/auth', authRoutes)
app.use('/api/save', saveRoutes)
app.use('/api/journeys', journeys)
app.use('/api/leaderboard', leaderboardRoutes)
app.use('/api', (_req, res) => res.status(404).json({ message: 'Không tìm thấy API.' }))
if (production) {
  app.use(express.static('dist', { index: false, maxAge: '1d' }))
  // Page routes have no dot, so a missing file still returns 404 instead of the game page.
  app.get(/^[^.]*$/, (_req, res) => {
    res.set('Cache-Control', 'no-cache').sendFile('index.html', { root: 'dist' })
  })
}
app.use((error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Dữ liệu JSON không hợp lệ.' })
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Dữ liệu yêu cầu quá lớn.' })
  if (error.name === 'MongoServerSelectionError' || error.name === 'MongoNetworkError') {
    return res.status(503).json({ message: 'Tạm thời không kết nối được cơ sở dữ liệu.' })
  }
  console.error('API error:', error.name, error.code ?? '')
  res.status(500).json({ message: 'Máy chủ gặp lỗi. Hãy thử lại sau.' })
})
