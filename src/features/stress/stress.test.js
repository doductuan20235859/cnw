import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { foods, harvest, roots, tools } from '../../../shared/features/job/lotusRules.js'
import { lessons, directions } from '../../../shared/features/study/data/kana.js'
import { applyDebtStress, afterHarvest, emergencyRest, getStressEffects, relax, restRelief, workStatus } from '../../../shared/features/stress/stressRules.js'

// Provide an isolated in-memory browser save for Zustand. Never read a player's profile.
let serialized = null
globalThis.window = { localStorage: {
  getItem: () => serialized,
  setItem: (_, value) => { serialized = value },
} }
const { useGameStore: store } = await import('../../stores/gameStore.js')
const get = store.getState
const set = store.setState
const reload = () => store.persist.rehydrate()
const counters = patch => set(s => ({ stressState: { ...s.stressState, ...patch } }))
const farm = patch => set(s => ({ farm: { ...s.farm, ...patch } }))
const pay = (type, amount) => get().confirmPayment({ type, amount, revision: get().bank.transactions.length, balance: get().farm.money })

beforeEach(() => {
  set(store.getInitialState(), true)
  get().initializeBank()
})

test('Mọi ngưỡng điều chỉnh tiền công, HP và tốc độ, giữ xác suất và vùng lực', () => {
  for (const [stress,pay,speed,hp] of [
    [0,1.05,1,0],[20,1.05,1,0],[21,1,1,0],[40,1,1,0],[41,.95,1.1,0],[60,.95,1.1,0],
    [61,.85,1.2,2],[80,.85,1.2,2],[81,.7,1.35,3],[99,.7,1.35,3],[100,0,0,0],
  ]) {
    const level = getStressEffects(stress)
    assert.deepEqual([level.pay,level.speed,level.extraHp], [pay,speed,hp])
    for (const [equipped, tool] of tools.entries()) {
      const start = { ...get().farm, equipped }
      const result = harvest(start, 50+tool.radius, 17, () => .999, level)
      if (stress === 100) { assert.equal(result,start); continue }
      assert.equal(result.last.type, 5)
      assert.equal(result.last.quality, 'perfect')
      assert.equal(result.last.reward, Math.round(488*10*1.5*pay))
      assert.equal(result.last.hp,tool.hp+hp)
    }
  }
})

test('Đào một lần chỉ trừ một lần, hiệu ứng đầu lượt, hủy hoặc thiếu sức không tăng Stress', () => {
  assert.equal(get().digLotus(-1),null)
  assert.equal(get().stressState.consecutiveWorkCount,0)
  const result = get().digLotus(50)
  assert.equal(result.reward, Math.round(420*roots[result.type].factor*1.5*1.05))
  assert.equal(get().stress,21)
  assert.equal(get().digLotus(50,20),null)
  assert.equal(get().digLotus(50).stressMultiplier,1)
  assert.equal(get().bank.transactions.length,2)
  farm({health: 10})
  set({stress:81})
  assert.equal(get().digLotus(50), null)
  assert.equal(get().stressState.consecutiveWorkCount,2)
})

test('Tăng dần theo chuỗi, cộng dồn gãy và HP thấp, tính nợ riêng từng 10 lượt', () => {
  for (const [turn,delta] of [[1,1],[5,1],[6,2],[10,2],[11,3],[20,3],[21,4],[30,4]]) {
    counters({ consecutiveWorkCount: turn-1 })
    assert.equal(afterHarvest(get(),{quality:'normal'}).stress,20+delta)
  }
  farm({health:19, money:100000})
  counters({consecutiveWorkCount:11, workCountForDebtPressure:8})
  get().digLotus(0)
  assert.equal(get().stress,26)
  get().equipLotusTool(2)
  get().buyLotusFood(4)
  reload()
  assert.equal(get().stressState.consecutiveWorkCount,12)
  get().restAtHome()
  assert.equal(get().stressState.consecutiveWorkCount,0)
  assert.equal(get().stressState.workCountForDebtPressure,9)
  get().digLotus(50)
  assert.equal(get().stress,27)
  assert.equal(get().stressState.workCountForDebtPressure,0)
  for (const [debt,amount] of [[100,5],[76,5],[75,4],[51,4],[50,3],[26,3],[25,1],[1,1],[0,0]]) {
    assert.equal(applyDebtStress({initialDebt:100,debt}),amount)
  }
  assert.equal(applyDebtStress({initialDebt:0,debt:100}),0)
})

test('Đạt 100 thì khóa ngay, 80 vẫn khóa và 79 mở lại, không mất tài sản', () => {
  set({stress:99})
  const receipt = get().digLotus(0)
  assert.equal(receipt.stressMultiplier,.7)
  assert.equal(get().stress,100)
  const money = get().farm.money
  assert.equal(get().digLotus(50),null)
  assert.equal(get().farm.money,money)
  get().relaxAtHome('call')
  get().restAtHome()
  get().buyLotusFood(1)
  reload()
  assert.equal(get().stress,80)
  assert.equal(get().stressState.isOverloaded,true)
  assert.equal(get().digLotus(50), null)
  set({stress:79})
  reload()
  assert(!get().stressState.isOverloaded)
  assert(get().digLotus(50))
})

test('Nhiều mốc trong một lần trả, giao dịch nhỏ và gửi tiền không nhận lặp', () => {
  farm({money:3000000})
  set({stress:95})
  pay('debt',100000)
  assert.equal(get().stress,95)
  assert.equal(pay('debt',300000).stressRelief,30)
  assert.equal(get().stress,65)
  reload()
  assert.deepEqual(get().stressState.appliedDebtMilestones,[25,50,75])
  pay('debt',1)
  assert.equal(get().stress,65)
  pay('debt',99999)
  assert.equal(get().stress,35)
  assert.equal(applyDebtStress(get().bank),0)
  set({stress:90})
  pay('family',49999)
  assert.equal(get().stress,90)
  pay('family',950001)
  assert.equal(get().stress,40)
  pay('family',1000000)
  reload()
  assert.equal(get().stress,10)
  pay('family',1)
  assert.equal(get().stress,10)
  assert.equal(get().stressState.appliedFamilyMilestones.length,6)
})

test('Bản lưu cũ giữ dữ liệu và đánh dấu trước các mốc đã đạt', () => {
  farm({money:2000000})
  pay('debt',500000)
  pay('family',300000)
  const old = JSON.parse(serialized)
  delete old.state.stress
  delete old.state.stressState
  serialized = JSON.stringify(old)
  reload()
  assert.equal(get().stress,20)
  assert.equal(get().farm.money,1200000)
  assert.equal(get().bank.debt,0)
  assert.deepEqual(get().stressState.appliedDebtMilestones,[25,50,75,100])
  assert.deepEqual(get().stressState.appliedFamilyMilestones,[50000,150000,300000])
  pay('family',1)
  assert.equal(get().stress,20)
})

test('Nghỉ, trang bị, thiết bị giải trí, gọi điện và thời gian chờ', () => {
  set({ stress:95 })
  farm({money:500000,health:100})
  assert(!get().relaxAtHome('radio'))
  for (const [bed, value] of [['futon',5],['quilt',7],['single',10],['double',15],['premium',20]]) {
    if (bed !== 'futon') get().changeFurniture(bed,'buy')
    assert.equal(restRelief(get().home),value)
  }
  for (const id of ['fan','ac','plant','sofa','radio','gaming']) get().changeFurniture(id,'buy')
  assert.equal(restRelief(get().home),28)
  assert.equal(get().stress,95)
  get().restAtHome()
  assert.equal(get().stress,67)
  assert(get().restAtHome().error)
  get().changeFurniture('radio','store')
  assert(!get().relaxAtHome('radio'))
  get().changeFurniture('radio','equip')
  get().relaxAtHome('radio')
  get().relaxAtHome('call')
  reload()
  assert.equal(get().stress,54)
  const {lastEntertainmentAt, lastFamilyCallAt} = get().stressState
  assert(!relax(get(),'gaming',lastEntertainmentAt+299999))
  assert.equal(relax(get(),'gaming',lastEntertainmentAt+300000).stress,39)
  assert(!relax(get(),'call',lastFamilyCallAt+599999))
  assert.equal(relax(get(),'call',lastFamilyCallAt+600000).stress,44)
})

test('Nghỉ khẩn cấp yêu cầu 30 giây và kiểm tra lại điều kiện hoàn tất', () => {
  assert(!get().emergencyRest())
  set({stress:100})
  counters({isOverloaded:true, workCountForDebtPressure:7, consecutiveWorkCount:12, consecutiveStudyCount:4})
  farm({health:0,money:0})
  assert(get().emergencyRest())
  reload()
  const end = get().stressState.emergencyUntil
  assert(!get().emergencyRest())
  assert(!emergencyRest(get(),tools[0],end-1,true))
  set(emergencyRest(get(),tools[0],end,true))
  assert.equal(get().stress,75)
  assert.equal(get().farm.health,20)
  assert.equal(get().farm.money,0)
  assert.equal(get().stressState.consecutiveStudyCount,0)
  assert.equal(get().stressState.workCountForDebtPressure,7)
  assert(workStatus(get(),tools[0]).canWork)
  assert(!get().emergencyRest(true))
})

test('Ăn một lần giảm đúng mức, chặn giao dịch vô ích hoặc thiếu tiền', () => {
  farm({health:100,money:0})
  const id = foods.findIndex(f => f.name === 'Mì ramen')
  get().buyLotusFood(id)
  assert.equal(get().stress,20)
  farm({money:5000})
  set({stress:3})
  get().buyLotusFood(id)
  get().buyLotusFood(id)
  assert.equal(get().stress,0)
  assert.equal(get().farm.money,4350)
  assert.equal(get().bank.transactions.length,1)
})

test('Chỉ tăng khi hoàn thành bài mới từ bài thứ tư sau nghỉ', () => {
  for (const lesson of lessons.slice(0,4)) {
    const answers = lesson.letters.flatMap(letter => directions.map(direction => ({
      id: letter.id, direction, value: direction === 'romaji' ? letter.romaji : letter.symbol,
    })))
    get().openKanaLesson(lesson.id)
    get().recordKanaAnswer(lesson.letters[0].id,false)
    get().submitKanaExam(lesson.id,answers.map(a => ({...a,value:'?'})))
    assert.equal(get().stress,20)
    get().submitKanaExam(lesson.id,answers)
    get().submitKanaExam(lesson.id,answers)
  }
  assert.equal(get().stress,21)
  assert.equal(get().stressState.consecutiveStudyCount,4)
  get().restAtHome()
  assert.equal(get().stressState.consecutiveStudyCount,0)
})

test('Du lịch áp dụng một lần, loại chuyến chỉ mua quà và giữ chuỗi tới lúc về', () => {
  const trip = (type, fields={}) => get().travelAction({type, trip:get().travel.active?.id ?? get().travel.summary, ...fields})
  farm({money:200000})
  set({stress:90})
  counters({consecutiveWorkCount:10,consecutiveStudyCount:5,workCountForDebtPressure:3})
  for (const action of [null,'shop','meal']) {
    assert(trip('depart',{place:'fuji',plan:[]}))
    trip('arrive')
    if (action) {
      trip('start',{action})
      trip('finish',{action,result:action==='shop'?{gift:'model'}:{solved:true}})
    }
    assert.equal(get().stress,90)
    assert.equal(get().stressState.consecutiveWorkCount,10)
    assert(trip('end'))
    assert(!trip('end'))
    reload()
    assert.equal(get().travel.history[0].relief.recovered,action==='meal'?35:0)
    trip('close')
  }
  assert.equal(get().stress,55)
  assert.equal(get().stressState.consecutiveStudyCount,0)
  assert.equal(get().stressState.consecutiveWorkCount,0)
  assert.equal(get().stressState.workCountForDebtPressure,3)
})

test('Hết TP tự tổng kết và thưởng khám phá trọn vẹn đúng một lần', () => {
  farm({money:100000})
  set({stress:85})
  const travel = get().travel
  set({ travel: { ...travel, progress: { kyoto: {
    visits: 1, first: 100, scores: { find:8, torii:2, gift:1 }, done: ['find','torii','gift'],
  } } } })
  const act = (type, args = {}) => get().travelAction({type, trip:get().travel.active?.id ?? get().travel.summary, ...args})
  for (const expected of [50,20]) {
    assert(act('depart',{place:'kyoto',plan:[]}))
    assert(act('arrive'))
    for (const action of ['gate','karuta','find']) {
      assert(act('start',{action}))
      const result = action === 'find' ? {found:8,total:8,hints:0,misses:0} : {solved:true}
      assert(act('finish',{action,result}))
    }
    assert.equal(get().travel.active, null)
    assert.equal(get().stress, expected)
    assert.equal(get().travel.history[0].relief.bonus, expected === 50 ? 5 : 0)
    reload()
    assert(act('postcard'))
    assert(act('close'))
    assert.equal(get().stress, expected)
  }
})
