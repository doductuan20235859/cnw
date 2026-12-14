import { servicesAt } from '../world/district.js'
import { recordTransaction, createBank } from '../bank/bankRules.js'
import { decreaseStress, afterHarvest, workStatus, resetWorkStreak } from '../stress/stressRules.js'
import { japanesePoints } from '../study/studyProgress.js'
import { fieldRules, tools } from '../job/lotusRules.js'

export const fresh = (challenge = false) => ({
  challenge, week: 1, left: 20, due: 0, strikes: 0, good: [], start: 0,
  seq: 0, shift: null, ending: null, closing: false, bath: 0, receipt: null,
})
export const busy = s => !!(s.run.ending || s.run.closing || s.run.shift || s.travel.active)
export const reserve = s => s.run.challenge ? s.run.due + (s.run.closing ? 0 : 2000) : 0
export const target = s => Math.max(0, Math.min(500000, s.run.week * 10000) - s.bank.paid)

function charge(s, amount, type, name) {
  const money = s.farm.money - amount
  const bank = recordTransaction(s.bank ?? createBank(s.farm), s.farm.money, money, type, name)
  return { bank, farm: { ...s.farm, money } }
}

export function advance(s, patch, turns, label) {
  const run = { ...s.run, ...patch.run, seq: s.run.seq + 1, left: s.run.left - turns }
  const next = { ...s, ...patch, run }
  const result = { ...patch, run }
  if (!run.challenge) {
    if (run.left <= 0) Object.assign(run, { left: run.left + 20, good: [], week: run.week + 1 })
    return result
  }
  if (s.stress < 100 && next.stress === 100) run.strikes++
  function lose(reason, missing = 0) {
    run.ending = { reason, missing, label, hp: s.farm.health, stress: s.stress, money: s.farm.money }
    return result
  }
  if (!next.farm.health) return lose('Kiệt sức')
  if (run.strikes >= 2) return lose('Quá tải kéo dài')
  if (run.left > 0) return result
  const paid = Math.min(next.farm.money, 2000 + run.due)
  Object.assign(result, charge(next, paid, 'rent', 'Tiền trọ tuần ' + run.week))
  const missing = run.due - paid
  run.due += 2000 - paid
  run.closing = true
  if (missing > 0) return lose('Mất chỗ ở', missing)
  return result
}

export function closeWeek(s) {
  const { run, bank, farm } = s
  if (!run.closing || run.ending) return
  if (run.week === 50 && bank.debt) {
    if (farm.money) return
    return { run: { ...run, ending: { reason: 'Quá hạn khoản vay', missing: bank.debt,
      label: 'Chốt tuần 50', hp: farm.health, money: farm.money, stress: s.stress } } }
  }
  return { run: { ...run, start: bank.transactions.length, closing: false, week: run.week + 1,
    left: 20, strikes: 0, good: [], receipt: null, seq: run.seq + 1 } }
}

export const localServices = {
  wash: ['Giặt đồng phục',300,0,5,0],
  wish: ['Treo thẻ cầu nguyện',200,0,6,0],
  post: ['Gửi bưu thiếp',100,0,3,0],
  river: ['Ngắm dòng sông',0,0,4,1],
  sing: ['Hát một bài',500,0,15,1],
}
export const weekly = ['wash','wish','post']
export const services = {
  ...localServices,
  walk: ['Đi bộ công viên', 0, -4, 12, 1],
  sleep: ['Ngủ bù', 0, 35, 18, 2],
  cook: ['Nấu cơm', 600, 32, 4, 1],
  clinic: ['Phòng khám', 2500, 70, 10, 0],
  bath: ['Tắm suối nóng', 1200, 10, 20, 0],
}
export function service(s, id, now = Date.now(), preview = false) {
  if (busy(s)) return {}
  if (id === 'rent') {
    const amount = Math.min(s.run.due, s.farm.money)
    if (!amount) return {}
    return { patch: { ...charge(s, amount, 'rent', 'Trả bù tiền trọ'), run: { ...s.run, due: s.run.due - amount, seq: s.run.seq+1 } } }
  }
  if (!Object.hasOwn(services,id)) return { error:'Không có dịch vụ' }
  if (Object.hasOwn(localServices,id) && s.run.place!==servicesAt[id]) return { error:'Bạn chưa đến nơi.' }
  if (weekly.includes(id) && s.run.lastVisit?.[id]===s.run.week) return { error:'Đã thực hiện tuần này' }
  const [name, price, hp, relief, turns] = services[id]
  const health = Math.min(100, s.farm.health + hp)
  const error = s.run.challenge && turns > s.run.left ? 'Thiếu lượt'
    : id === 'cook' && !s.home.equipped.fridge ? 'Cần đặt tủ lạnh'
    : id === 'bath' && s.run.bath > now ? 'Chờ ' + Math.ceil((s.run.bath-now)/1000) + 's'
    : health < 1 && hp < 0 ? 'Cần 5 HP'
    : health <= s.farm.health && !s.stress ? 'Đã hồi đủ'
    : price > s.farm.money ? 'Thiếu tiền' : ''
  if (error || preview) return { error }
  const patch = charge(s, price, 'life', name)
  patch.farm.health = health
  if (weekly.includes(id)) patch.run={lastVisit:{...s.run.lastVisit,[id]:s.run.week}}
  if (id === 'bath') patch.run = { bath: now + 300000 }
  Object.assign(patch, decreaseStress(s, relief, name, id === 'sleep' ? resetWorkStreak() : {}))
  return { patch: advance(s, patch, turns, name) }
}

export const jobs = {
  lotus: ['Đào sen', 0, fieldRules.basePay, fieldRules.payPerPoint, 0, 0, 'Canh lực để kéo củ nguyên vẹn'],
  load: ['Bốc vác', 0, 510, 5, 13, 0, 'Xếp hàng vừa khoang, hàng nặng ở dưới'],
  factory: ['Nhà máy', 10, 880, 7, 7, 2, 'So tem, hình và số linh kiện trong 4 giây'],
  delivery: ['Giao hàng', 20, 820, 8, 9, -1, 'Chọn đường ngắn nhất còn mở'],
  office: ['Văn phòng', 46, 1050, 9, 3, 4, 'Phân loại thư, đánh dấu khẩn khi hạn hôm nay'],
}
export function quote(s, id, rush = false) {
  const [name, min, base, rate, hp, stress] = jobs[id]
  const points = japanesePoints(s.study)
  const status = workStatus(s, { hp: hp || tools[s.farm.equipped].hp })
  const cost = status.hp + (rush ? 4 : 0)
  const adjustment = stress + (rush ? 6 : 0)
  const pay = (base + rate * points) * status.pay * (rush ? 1.25 : 1)
  const error = points < min ? 'Cần ' + min + ' Kana' : status.locked ? 'Đang quá tải'
    : rush && s.stress >= 61 ? 'Cần Stress dưới 61' : s.farm.health < cost + Number(rush) ? 'Thiếu sức' : ''
  const risk = afterHarvest(s, { quality: id === 'lotus' ? 'broken' : '' }, adjustment).stress
  const bonus = s.run.good.length === 2 && !s.run.good.includes(id)
  const low = afterHarvest(s, {}, adjustment, bonus).stress
  return { name, cost, pay, error, adjustment, low, risk, status,
    danger: s.run.challenge && (cost === s.farm.health || (risk === 100 && s.run.strikes > 0)) }
}

export function settleJob(s, id, rush, score, harvest) {
  const q = quote(s, id, rush)
  const wage = harvest?.last.reward ?? Math.round(q.pay * [0.5,0.5,0.85,0.85,1,1.2][score])
  const farm = harvest ?? { ...s.farm, health: s.farm.health - q.cost, money: s.farm.money + wage, earnings: s.farm.earnings + wage }
  const good = score >= 4 ? [...new Set([...s.run.good, id])] : s.run.good
  const bonus = good.length === 3 && s.run.good.length === 2
  const name = q.name + (rush ? ' · Ca gấp' : '')
  let bank = recordTransaction(s.bank ?? createBank(s.farm), s.farm.money, farm.money, 'work', name)
  if (bonus) {
    bank = recordTransaction(bank, farm.money, farm.money+1000, 'multi', 'Ba nghề trong tuần')
    farm.money += 1000
  }
  const stress = afterHarvest(s, harvest?.last ?? {}, q.adjustment, bonus)
  const receipt = { name, score, wage, bonus, hp: q.cost, delta: stress.stress - s.stress }
  return advance(s, { farm, bank, ...stress, run: { shift: null, good, receipt } }, 1, name)
}
