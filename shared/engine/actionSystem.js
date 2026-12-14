import { actions } from '../data/actions.js'

export function adjustStats(stats, effects) {
  const updated = { ...stats }
  for (const [key, delta] of Object.entries(effects)) {
    updated[key] = Math.max(0, Math.min(100, updated[key] + delta))
  }
  return updated
}

export function actionError(game, id) {
  const action = actions[id]
  if (!game || game.phase !== 'PLAYING') return 'Hãy hoàn tất bước hiện tại trước.'
  if (!action) return 'Hoạt động không tồn tại.'
  if ((game.uses[id] ?? 0) >= action.limit) return 'Đã đạt giới hạn tuần.'
  if (game.ap < action.ap) return 'Không đủ AP.'
  if (game.finance.money + (action.money ?? 0) < 0) return 'Không đủ tiền.'
  if (game.stats.energy + (action.stats?.energy ?? 0) < 0) return 'Không đủ năng lượng.'
  if (game.stats.health < (action.minHealth ?? 0)) return 'Sức khỏe cần đạt ít nhất 30.'
  return ''
}
