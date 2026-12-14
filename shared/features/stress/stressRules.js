import { hasNewHouse, hasRepairs } from '../bank/bankRules.js'
import { stressConfig as config } from './stressConfig.js'

const clamp = value => Math.max(config.min, Math.min(config.max, value))
export const getStressEffects = value => config.levels.find(level => clamp(value) <= level.max)
export const getStressLevel = value => getStressEffects(value).name
export const formatFactor = n => '×' + n.toLocaleString('vi-VN', { minimumFractionDigits: 2 })
const overloaded = (value, wasLocked) => value >= config.max || (Boolean(wasLocked) && value >= config.unlockBelow)

function reached(bank, family) {
  if (!bank) return []
  if (family) return config.familyMilestones.filter(([amount]) => bank.sent >= amount)
  if (!bank.initialDebt) return []
  return config.debtMilestones.filter(([percent]) => bank.paid * 100 >= bank.initialDebt * percent)
}

export function restoreStress(saved = {}) {
  const stress = Number.isFinite(saved.stress) ? clamp(saved.stress) : config.initial
  const old = saved.stressState
  const applied = (previous, family) => [...new Set([...(previous ?? []), ...reached(saved.bank, family).map(([key]) => key)])]
  return {
    stress,
    stressState: {
      consecutiveWorkCount: 0, workCountForDebtPressure: 0, consecutiveStudyCount: 0,
      lastFamilyCallAt: null, lastEntertainmentAt: null, emergencyUntil: null,
      ...old,
      isOverloaded: overloaded(stress, old?.isOverloaded),
      appliedDebtMilestones: applied(old?.appliedDebtMilestones, false),
      appliedFamilyMilestones: applied(old?.appliedFamilyMilestones, true),
    },
  }
}

// These patches are committed together with the action that caused the change.
function change(state, effects, counters = {}) {
  const before = state.stress
  const stress = clamp(before + effects.reduce((sum, [amount]) => sum + amount, 0))
  const isOverloaded = overloaded(stress, state.stressState.isOverloaded)
  const stressState = { ...state.stressState, ...counters, isOverloaded }
  if (stress === before) return { stress, stressState }
  const threshold = !isOverloaded && getStressLevel(stress) !== getStressLevel(before)
  const status = isOverloaded ? 'Quá tải' : getStressLevel(stress)
  const reasons = effects.filter(([amount]) => amount)
  return {
    stress, stressState,
    stressNotice: {
      delta: stress - before,
      reasons: reasons.map(([amount, reason]) => reasons.length === 1 ? reason :
        (amount > 0 ? '+' : '−') + Math.abs(amount) + ' ' + reason),
      status: threshold || state.stressState.isOverloaded !== isOverloaded ? status : '',
    },
  }
}

export const increaseStress = (state, amount, reason, counters) => change(state, [[amount, reason]], counters)
export const decreaseStress = (state, amount, reason, counters) => change(state, [[-amount, reason]], counters)
export const resetWorkStreak = () => ({ consecutiveWorkCount: 0, consecutiveStudyCount: 0, emergencyUntil: null })

export function workStatus(state, tool) {
  const level = getStressEffects(state.stress)
  const locked = overloaded(state.stress, state.stressState.isOverloaded)
  const hp = tool.hp + level.extraHp
  return { ...level, hp, locked, canWork: !locked && state.farm.health >= hp }
}

export function applyDebtStress(bank) {
  const ratio = bank?.initialDebt > 0 ? bank.debt / bank.initialDebt : 0
  return config.debtPressure.find(([min]) => ratio > min)?.[1] ?? 0
}

export function afterHarvest(state, result, adjustment = 0, bonus = false) {
  const count = state.stressState.consecutiveWorkCount + 1
  const debtCount = (state.stressState.workCountForDebtPressure + 1) % config.debtInterval
  const base = config.work.find(([max]) => count <= max)[1]
  const effects = [[base, 'Ca thứ ' + count]]
  if (adjustment) effects.push([adjustment, 'Tính chất ca'])
  if (bonus) effects.push([-3, 'Thưởng đa nghề'])
  if (result.quality === 'broken') effects.push([config.broken, 'Củ sen gãy'])
  if (state.farm.health < config.lowHealth) effects.push([config.lowHealthCost, 'Sức khỏe thấp'])
  if (!debtCount) effects.push([applyDebtStress(state.bank), 'Áp lực khoản nợ'])
  return change(state, effects, { consecutiveWorkCount: count, workCountForDebtPressure: debtCount, emergencyUntil: null })
}

export function afterLesson(state, study, lessonId) {
  if (state.study.completed[lessonId] || !study.completed[lessonId]) return {}
  const count = state.stressState.consecutiveStudyCount + 1
  return increaseStress(state, count > config.freeLessons ? config.studyCost : 0, 'Học liên tục', { consecutiveStudyCount: count })
}

export function afterPayment(state, bank, type) {
  const family = type === 'family'
  const field = family ? 'appliedFamilyMilestones' : 'appliedDebtMilestones'
  const previous = state.stressState[field]
  const fresh = reached(bank, family).filter(([key]) => !previous.includes(key))
  if (!fresh.length) return {}
  const effects = fresh.map(([key, relief]) => [-relief, family
    ? 'Gửi về nhà ' + key.toLocaleString('vi-VN') + ' ¥'
    : 'Trả ' + key + '% nợ'])
  return change(state, effects, { [field]: [...previous, ...fresh.map(([key]) => key)] })
}

export function restRelief(home) {
  const { bed, cooling, sofa, plant } = home.equipped
  if (!bed || !home.owned.includes(bed)) return 0
  return [bed, cooling, sofa, plant].reduce((sum, id) =>
    sum + (home.owned.includes(id) ? config.rest[id] ?? 0 : 0), 0)
}

export function afterRest(state) {
  return decreaseStress(state, restRelief(state.home), 'Nghỉ tại phòng trọ', resetWorkStreak())
}

export const remaining = (last, duration, now) => last == null ? 0 : Math.max(0, Math.ceil((last + duration - now) / 1000))

export function familyDialogue({ stress, bank, farm, travel }) {
  if (stress >= 61) return ['Dạo này con hơi áp lực, con muốn nghe giọng bố mẹ.', 'Con đừng cố gắng làm việc quá sức. Bố mẹ ở nhà vẫn ổn, con nhớ giữ gìn sức khỏe nhé.']
  if (farm.health < config.lowHealth) return ['Hôm nay con mệt nên về phòng sớm.', 'Ăn một bữa ngon rồi ngủ sớm nhé. Công việc để mai cũng được.']
  if (hasNewHouse(bank?.sent)) return ['Ở nhà mới, bố mẹ quen chưa ạ?', 'Quen rồi con. Phòng con ở trên gác, mở cửa sổ là nhìn ra cánh đồng.']
  if (hasRepairs(bank?.sent)) return ['Mái nhà mới qua trận mưa đầu tiên có ổn không mẹ?', 'Khô ráo rồi con ạ. Bố cất hết chậu hứng nước đi rồi, tối qua cả nhà ngủ ngon lắm.']
  if (bank?.sent) return ['Bố mẹ nhận được tiền con gửi chưa ạ?', 'Nhà mình nhận rồi con ạ. Con nhớ dành tiền cho bản thân nữa nhé.']
  if (bank?.debt === 0) return ['Nhà mình đã trả hết nợ rồi bố mẹ ạ!', 'Con đã vất vả nhiều rồi. Cả nhà rất tự hào về con.']
  if (travel.history.length) return ['Hôm nay con xem lại ảnh chuyến đi, con nhớ nhà quá.', 'Khi nào rảnh gửi thêm ảnh cho cả nhà xem nhé!']
  return ['Bố mẹ ở nhà thế nào rồi ạ?', 'Cả nhà vẫn khỏe. Con cứ từ từ trả nợ, nhớ ăn uống đầy đủ nhé.']
}

export function relax(state, id, now) {
  const { stressState, home } = state
  const call = id === 'call'
  const device = config.entertainment[id]
  if (!call && (!device || !home.owned.includes(id) || !Object.values(home.equipped).includes(id))) return
  const field = call ? 'lastFamilyCallAt' : 'lastEntertainmentAt'
  const cooldown = call ? config.cooldown.call : config.cooldown.entertainment
  if (remaining(stressState[field], cooldown, now) || !state.stress) return
  return decreaseStress(state, call ? config.callRecovery : device.recovery,
    call ? 'Gọi về gia đình' : device.label, { [field]: now })
}

export function emergencyRest(state, tool, now, complete) {
  const { locked, canWork } = workStatus(state, tool)
  if (canWork && !(state.run?.challenge && state.farm.health < 20)) return
  const { emergencyUntil } = state.stressState
  if (!complete) {
    if (emergencyUntil != null) return
    return { stressState: { ...state.stressState, emergencyUntil: now + config.cooldown.emergency } }
  }
  if (emergencyUntil == null || now < emergencyUntil) return
  return {
    ...decreaseStress(state, locked ? Math.max(0, state.stress - config.emergencyStress) : 0, 'Nghỉ khẩn cấp', resetWorkStreak()),
    farm: { ...state.farm, health: Math.max(config.emergencyHealth, state.farm.health) },
  }
}

export function afterTravel(state, next, place) {
  const previous = state.travel.active
  if (!previous && next.active) {
    return { travel: { ...next, active: { ...next.active, stressAtDeparture: state.stress } } }
  }
  if (!previous || next.active || next.summary !== previous.id) return {}
  const [trip, ...history] = next.history
  if (!trip || trip.id !== previous.id || trip.relief || trip.fare !== place.fare) return {}
  const eligible = trip.completed.some(id => place.activities.some(a => a.id === id && a.kind !== 'shop'))
  const bonus = eligible && trip.badges.includes(place.title) ? config.exploredBonus : 0
  const patch = eligible ? decreaseStress(state, config.travel[place.id] + bonus + (trip.stars ?? 0) * 2, 'Du lịch ' + place.name, resetWorkStreak()) : {}
  const after = patch.stress ?? state.stress
  const relief = { before: trip.stressAtDeparture ?? state.stress, recovered: state.stress - after, after, bonus, eligible }
  return { ...patch, travel: { ...next, history: [{ ...trip, relief }, ...history] } }
}
