import test from 'node:test'
import assert from 'node:assert/strict'
import { initialTravel, travelCommand } from '../../../shared/features/travel/travelRules.js'
import { destinations, getActivity, percent } from '../../../shared/features/travel/destinations.js'
import { cakeScore, findStars, frameAt, ratePhoto, stars } from '../../../shared/features/travel/games.js'

function simulator(money = 200000, roll = .85) {
  let state = { farm: { money, health: 99 }, home: { equipped: { bed: 'futon' } }, travel: initialTravel }
  function act(type, args = {}) {
    const { active, summary } = state.travel
    const cmd = { type, trip: active?.id ?? summary, action: active?.current, ...args }
    const result = travelCommand(state, cmd, 1000, () => roll)
    // Rehydrate between actions, as if the tab were closed and reopened.
    if (result) state = JSON.parse(JSON.stringify({ ...state, ...result }))
    return Boolean(result)
  }
  function visit(place) {
    assert(act('depart', { place, plan: [] }))
    assert(act('arrive'))
  }
  function play(action, result = { solved: true }) {
    assert(act('start', { action }))
    assert(act('finish', { result }))
    assert(!act('finish', { action, result }))
  }
  function shoot(action) {
    const t = getActivity(destinations[state.travel.active.place], action).target
    play(action, { shots: [{ frame: frameAt(t.x,t.y,t.zoom), phase: Math.PI/2, time: 500 }], pick: 0 })
  }
  return { act, play, visit, shoot, get state() { return state } }
}

test('Vé, giới hạn lịch trình, tiền và TP được kiểm tra trong store', () => {
  const s = simulator(15000)
  for (const place of ['tokyo','kyoto','unknown']) assert(!s.act('depart', { place, plan: [] }))
  assert(!s.act('depart', { place: 'fuji', plan: ['peak','lake','find','meal'] }))
  s.visit('fuji')
  assert(!s.act('depart', { place: 'fuji', plan: [] }))
  assert.equal(s.state.farm.money, 0)
  assert(!s.act('start', { action: 'cook' }))
  assert(!s.act('start', { action: 'meal' }))
  assert(!s.act('start', { action: 'peak', trip: 999 }))
  assert(s.act('start', { action: 'peak' }))
  assert(!s.act('start', { action: 'peak' }))
  assert.equal(s.state.travel.active.tp, 4)
  assert(!s.act('end'))
  assert(s.act('abandon'))
  assert(s.act('end'))
  assert.equal(s.state.travel.history[0].stamp, false)
  assert.equal(s.state.travel.spent, 15000)
  assert(s.act('postcard'))
  assert(!s.act('postcard'))
  assert.equal(s.state.farm.money, 0)
})

test('Lượt đã mua và sự kiện không bị đổi hoặc trừ lặp sau khi tải lại', () => {
  const s = simulator(26000,.3)
  s.visit('fuji')
  assert.equal(s.state.travel.active.event, 'sale')
  assert(s.act('start', { action: 'shop' }))
  assert(!s.act('start', { action: 'shop' }))
  assert(!s.act('finish', { result: {gift: 'lantern'} }))
  assert(s.act('finish', { result: {gift: 'model'} }))
  assert.equal(s.state.travel.active.event, 'sale')
  assert.equal(s.state.farm.money, 9400)
  assert(!s.act('start', { action: 'shop' }))
  s.shoot('peak')
  s.shoot('lake')
  assert(!s.act('start', { action: 'find' }))
  assert.equal(s.state.travel.active.tp,1)
})

test('Xếp hạng ảnh, tìm đồ và hai mặt bánh theo ngưỡng', () => {
  assert.deepEqual([49,50,69,70,84,85].map(stars), [0,1,1,2,2,3])
  assert.deepEqual([2,3,5].map(n => findStars(n,5,0,2)), [0,1,3])
  assert.equal(findStars(8,8,1,0), 2)
  assert.equal(findStars(12,12,0,3), 2)
  assert.deepEqual([2900,3000,3700,5000,8000].map(t => cakeScore(5000,t)), [0,50,80,100,10])
  const target = getActivity(destinations.fuji,'peak').target
  assert.equal(ratePhoto(target, frameAt(51,21,1.5), Math.PI/2).score, 100)
  assert.equal(ratePhoto(target, frameAt(100,100,2.5), Math.PI/2).stars, 0)
})

test('Quay lại Phú Sĩ, album giữ ảnh đẹp và không cấp trùng quà hay tem', () => {
  const s = simulator()
  s.visit('fuji')
  s.shoot('peak')
  s.shoot('lake')
  s.play('find', { found: 5, total: 5, hints: 0, misses: 1 })
  assert.equal(s.state.travel.active, null)
  assert.equal(s.state.travel.history[0].stamp, true)
  assert(s.act('close'))
  assert(s.act('favorite', { id: s.state.travel.album[1].id }))
  s.visit('fuji')
  s.play('shop', { gift: 'model' })
  s.play('peak', { shots: [{ time: 600, frame: frameAt(1,99,2), phase: 0 }], pick: 0 })
  assert.equal(s.state.travel.album.length, 2)
  assert.equal(s.state.travel.album[1].score, 100)
  assert(s.state.travel.album[1].favorite)
  assert.equal(s.state.travel.active.stamp, false)
  assert.equal(percent(s.state.travel,destinations.fuji), 100)
  assert.deepEqual(s.state.travel.gifts,['card','model','landscape'])
  assert(!s.act('display',{ id: 'charm' }))
  assert(s.act('display',{ id: 'model' }))
  assert.equal(s.state.home.equipped['travel-shelf'], 'model')
  assert.equal(s.state.home.equipped.bed, 'futon')
})

test('Hoàn thành Kyoto và Osaka, lưu quà riêng, ẩm thực và thành tựu', () => {
  const s = simulator()
  s.visit('kyoto')
  s.play('find', {found: 8, total: 8, hints: 1, misses: 0})
  s.play('karuta')
  s.shoot('torii')
  assert.equal(percent(s.state.travel,destinations.kyoto),100)
  assert.deepEqual(s.state.travel.gifts,['fan','charm','lantern'])
  assert(s.act('close'))
  s.visit('osaka')
  s.play('cook', {cakes: Array(6).fill({score: 100})})
  s.play('street')
  s.play('meal')
  s.play('shop', { gift: 'takoyaki' })
  assert.equal(s.state.travel.progress.osaka.scores.foods,3)
  assert.equal(s.state.farm.health,100)
  assert(s.act('close'))
  s.visit('osaka')
  s.shoot('neon')
  assert.equal(percent(s.state.travel,destinations.osaka),100)
  assert(s.state.travel.gifts.includes('platter'))
  assert(s.state.travel.achievements.includes('Đầu bếp Osaka'))
  assert.equal(s.state.travel.spent,200000-s.state.farm.money)
})
