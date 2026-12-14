import { Router } from 'express'
import * as engine from '../shared/engine/gameEngine.js'
import { actions } from '../shared/data/actions.js'
import { actionError } from '../shared/engine/actionSystem.js'
import { GameSave } from './models.js'
import { requireAccount } from './auth.js'

const text = (value) => typeof value === 'string' ? value : ''
const validVersion = (saveId, revision) => typeof saveId === 'string' && /^[a-f0-9]{24}$/.test(saveId)
  && Number.isSafeInteger(revision) && revision > 0
const integer = (value) => Number.isSafeInteger(value) && value >= 0
const payload = (save) => save ? { id: String(save._id), revision: save.revision, game: save.game } : null
const conflict = (res) => res.status(409).json({ message: 'Bản lưu đã thay đổi. Đã yêu cầu tải lại trạng thái mới nhất.' })
const ownership = (userId, saveId, revision) => ({ userId, _id: saveId, revision })

function playerDraft(input) {
  return {
    name: text(input?.name),
    age: input?.age,
    gender: text(input?.gender).slice(0, 24),
    avatarId: text(input?.avatarId),
    backgroundId: text(input?.backgroundId),
    goalId: text(input?.goalId),
    countryId: text(input?.countryId),
    jobId: text(input?.jobId),
  }
}

const operations = {
  act: {
    check: (value) => typeof value === 'string' && Object.hasOwn(actions, value),
    apply: engine.executeAction,
    message: actionError,
  },
  useItem: { check: (value) => typeof value === 'string' && Object.hasOwn(actions, value), apply: engine.useItem },
  payDebt: { check: (value) => integer(value) && value > 0, apply: engine.payDebt },
  remit: { check: (value) => integer(value) && value > 0, apply: engine.remitMoney },
  settle: { check: integer, apply: engine.nextTurn },
  event: { check: integer, apply: engine.resolveEvent },
  endEarly: { check: (value) => value == null, apply: engine.endEarly },
}

export const saveRoutes = Router()

saveRoutes.use(requireAccount)

saveRoutes.get('/', async (req, res) => {
  const save = await GameSave.findOne({ userId: req.user._id }).lean()
  res.json({ save: payload(save) })
})

saveRoutes.put('/', async (req, res) => {
  const { draft, saveId, revision } = req.body ?? {}
  const game = engine.createPlayer(playerDraft(draft))
  if (!game) return res.status(400).json({ message: 'Thông tin tạo nhân vật không hợp lệ.' })

  if (saveId == null && revision == null) {
    try {
      const save = await GameSave.create({ userId: req.user._id, game })
      return res.status(201).json({ save: payload(save) })
    } catch (error) {
      if (error.code === 11000) return conflict(res)
      throw error
    }
  }

  if (!validVersion(saveId, revision)) return res.status(400).json({ message: 'Thiếu mã bản lưu hoặc phiên bản hợp lệ.' })
  const save = await GameSave.findOneAndUpdate(
    ownership(req.user._id, saveId, revision),
    { $set: { game }, $inc: { revision: 1 } },
    { returnDocument: 'after' },
  ).lean()
  if (!save) return conflict(res)
  res.json({ save: payload(save) })
})

saveRoutes.post('/command', async (req, res) => {
  const { command, value, saveId, revision } = req.body ?? {}
  if (!validVersion(saveId, revision) || typeof command !== 'string' || !Object.hasOwn(operations, command) || !operations[command].check(value)) {
    return res.status(400).json({ message: 'Yêu cầu hành động không hợp lệ.' })
  }
  const filter = ownership(req.user._id, saveId, revision)
  const current = await GameSave.findOne(filter).lean()
  if (!current) return conflict(res)

  const operation = operations[command]
  const updated = operation.apply(current.game, value)
  if (updated === current.game) {
    return res.status(422).json({ message: operation.message?.(current.game, value) || 'Hành động này không hợp lệ với trạng thái hiện tại.' })
  }

  // Apply the change only if the state read above is still the current revision.
  const save = await GameSave.findOneAndUpdate(
    filter,
    { $set: { game: updated }, $inc: { revision: 1 } },
    { returnDocument: 'after' },
  ).lean()
  if (!save) return conflict(res)
  res.json({ save: payload(save) })
})

saveRoutes.delete('/', async (req, res) => {
  const { saveId, revision } = req.body ?? {}
  if (!validVersion(saveId, revision)) return res.status(400).json({ message: 'Thiếu mã bản lưu hoặc phiên bản hợp lệ.' })
  const result = await GameSave.deleteOne(ownership(req.user._id, saveId, revision))
  if (result.deletedCount !== 1) return conflict(res)
  res.status(204).end()
})
