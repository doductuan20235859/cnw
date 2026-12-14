import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { Router } from 'express'
import { ipKeyGenerator, rateLimit } from 'express-rate-limit'
import { Session, User } from './models.js'

const deriveKey = promisify(scrypt)
const params = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }
const cookieName = 'xkld_session'
const lifetime = 7 * 24 * 60 * 60 * 1000
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/api',
}
const dummySalt = randomBytes(16)
const dummyKey = Buffer.alloc(64)
const limits = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Bạn đã thử quá nhiều lần. Hãy thử lại sau ít phút.' },
}
// A whole class can share one IP: enough for 45 people to register and log in.
const authLimiter = rateLimit({ ...limits, limit: 100 })

const trim = (value) => typeof value === 'string' ? value.trim() : ''
const emailFrom = (value) => trim(value).toLowerCase()
const loginLimiter = rateLimit({
  ...limits,
  limit: 10,
  keyGenerator: (req) => ipKeyGenerator(req.ip) + ' ' + emailFrom(req.body?.email).slice(0, 254),
})
const validEmail = (value) => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
const validPassword = (value) => typeof value === 'string' && value.length >= 12 && Buffer.byteLength(value) <= 128
const digest = (token) => createHash('sha256').update(token).digest('hex')
const account = (user) => ({ id: String(user._id), name: user.name, email: user.email })

function tokenFrom(req) {
  const token = req.cookies[cookieName]
  return typeof token === 'string' && /^[a-f0-9]{64}$/.test(token) ? token : null
}

export async function accountFrom(req) {
  const token = tokenFrom(req)
  if (!token) return null
  const session = await Session.findOne({ digest: digest(token), expiresAt: { $gt: new Date() } }).lean()
  if (!session) return null
  return User.findById(session.userId).lean()
}

async function authenticate(req, res, user, status) {
  const token = randomBytes(32).toString('hex')
  await Session.create({ digest: digest(token), userId: user._id, expiresAt: new Date(Date.now() + lifetime) })
  const previous = tokenFrom(req)
  if (previous) await Session.deleteOne({ digest: digest(previous) })
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: lifetime }).status(status).json({ user: account(user) })
}

export async function requireAccount(req, res, next) {
  const user = await accountFrom(req)
  if (!user) return res.status(401).json({ message: 'Hãy đăng nhập để truy cập bản lưu tài khoản.' })
  req.user = user
  next()
}

export const authRoutes = Router()

authRoutes.get('/session', async (req, res) => {
  const user = await accountFrom(req)
  res.json({ user: user ? account(user) : null })
})

authRoutes.post('/register', authLimiter, async (req, res) => {
  const email = emailFrom(req.body?.email)
  const name = trim(req.body?.name)
  const password = req.body?.password

  if (!validEmail(email) || name.length < 2 || name.length > 40 || !validPassword(password)) {
    return res.status(400).json({ message: 'Kiểm tra email, tên hiển thị và mật khẩu từ ít nhất 12 ký tự, tối đa 128 byte.' })
  }

  const salt = randomBytes(16)
  const key = await deriveKey(password, salt, 64, params)
  let user
  try {
    user = await User.create({ name, email, passwordHash: salt.toString('hex') + ':' + key.toString('hex') })
  } catch (error) {
    if (error.code !== 11000) throw error
    return res.status(409).json({ message: 'Email đã được đăng ký.' })
  }
  await authenticate(req, res, user, 201)
})

authRoutes.post('/login', authLimiter, loginLimiter, async (req, res) => {
  const email = emailFrom(req.body?.email)
  const password = req.body?.password
  if (!validEmail(email) || !validPassword(password)) {
    return res.status(400).json({ message: 'Email hoặc mật khẩu không hợp lệ.' })
  }
  const user = await User.findOne({ email }).select('+passwordHash').lean()
  const [salt, key] = user
    ? user.passwordHash.split(':').map((part) => Buffer.from(part, 'hex'))
    : [dummySalt, dummyKey]
  const candidate = await deriveKey(password, salt, key.length, params)
  if (!timingSafeEqual(candidate, key) || !user) {
    return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng.' })
  }
  await authenticate(req, res, user, 200)
})

authRoutes.post('/logout', async (req, res) => {
  const token = tokenFrom(req)
  if (token) await Session.deleteOne({ digest: digest(token) })
  res.clearCookie(cookieName, cookieOptions).status(204).end()
})
