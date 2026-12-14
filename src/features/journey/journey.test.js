import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { averageHarvest, basePay } from '../../../shared/features/job/lotusRules.js'
import { available } from '../../../shared/features/travel/destinations.js'
import { kanaById } from '../../../shared/features/study/data/kana.js'
import { quote, service } from '../../../shared/features/journey/rules.js'
import { answer } from '../../../shared/features/journey/tasks.js'

let save
globalThis.window = { localStorage: { getItem:()=>save, setItem:(_,data)=>{ save=data } } }
const { useGameStore: store } = await import('../../stores/gameStore.js')
const get = store.getState
const set = store.setState
const reload = ()=>store.persist.rehydrate()
const act = (action,data)=>get().journey(action,get().run.seq,data)
const farm = patch=>set(s=>({farm:{...s.farm,...patch}}))
const run = patch=>set(s=>({run:{...s.run,...patch}}))
const pay = (amount,type='debt')=>get().confirmPayment({amount,type,revision:get().bank.transactions.length,balance:get().farm.money})
const visit = (type,data={})=>get().travelAction({type,trip:get().travel.active?.id,action:get().travel.active?.current,...data})
function complete(id,rush=false) {
  act('start',{id,rush})
  for(let j=0;j<5;j++){
    const shift=get().run.shift
    const correct=shift.tasks[j].valid.indexOf(true)
    assert(correct>=0)
    act('answer',{choice:correct})
    if(j!==4) act('continue')
  }
  act('submit')
}
beforeEach(()=>{
  set(store.getInitialState(),true)
  get().newRun(true)
})

test('Đào bình thường có lương kỳ vọng cao hơn bốc vác 4/5 từ 3–6% ở mọi mức Kana',()=>{
  for (let k=0;k<=92;k++) {
    const study={mastered:Object.fromEntries(Object.keys(kanaById).slice(0,k).map(key=>[key,true]))}
    for (const stress of [20,30,50,70,90]) {
      const s={...get(),study,stress}
      const dig=quote(s,'lotus'), load=quote(s,'load')
      assert.equal(dig.pay,basePay(k)*dig.status.pay)
      assert(dig.pay<(500+10*k)*dig.status.pay)
      assert(load.pay<(950+3*k)*load.status.pay)
      const ratio=averageHarvest(dig.pay)/Math.round(load.pay)
      assert(ratio>=1.03 && ratio<=1.06)
    }
  }
})

test('Khóa ca, lưu từng mục tiêu, chặn nộp hai lần',async()=>{
  act('start',{id:'office'})
  assert.equal(get().run.shift,null)
  act('start',{id:'load'})
  const shift=get().run.shift
  act('answer',{choice:shift.tasks[0].valid.indexOf(true)})
  await reload()
  assert.deepEqual(get().run.shift.tasks,shift.tasks)
  assert.equal(get().run.shift.score,1)
  assert(!get().digLotus(50))
  assert(pay(1).error)
  assert(!get().buyLotusFood(0))
  const seq=get().run.seq
  act('submit')
  get().journey('submit',seq)
  assert.equal(get().run.left,19)
  assert.equal(get().farm.health,67)
  assert.equal(get().farm.money,4768)
  assert.equal(get().bank.transactions.length,1)
})

test('Bốn nghề, áp lực nợ, thưởng đa nghề và ca gấp',()=>{
  set(s=>({study:{...s.study,mastered:Object.fromEntries(Object.keys(kanaById).slice(0,46).map(k=>[k,true]))},
    stressState:{...s.stressState,workCountForDebtPressure:9}}))
  complete('load',true)
  assert.equal(get().farm.health,63)
  assert.equal(get().stress,32)
  assert.equal(get().run.receipt.wage,Math.round(740*1.05*1.25*1.2))
  complete('factory')
  complete('office')
  complete('delivery')
  assert.equal(get().bank.transactions.filter(t=>t.type==='multi').length,1)
  assert.equal(get().run.good.length,4)
  assert.equal(get().stressState.workCountForDebtPressure,3)
  assert.equal(get().farm.money,4500+get().bank.income)
})

test('Ca nhà máy hết giờ tính sai kể cả khi chọn đúng',()=>{
  set(s=>({study:{...s.study,mastered:Object.fromEntries(Object.keys(kanaById).slice(0,10).map(k=>[k,true]))}}))
  act('start',{id:'factory'})
  const shift=get().run.shift
  assert.equal(answer(shift,shift.tasks[0].valid.indexOf(true),shift.deadline).score,0)
})

test('0 HP ưu tiên hơn thu trọ, khóa bản thua, phục hồi ô lưu cũ',async()=>{
  farm({health:13})
  run({left:1})
  assert(quote(get(),'load').danger)
  act('start',{id:'load'})
  assert(!get().run.shift)
  assert(get().emergencyRest())
  act('start',{id:'load',confirmed:true})
  act('submit')
  await reload()
  assert.equal(get().run.ending.reason,'Kiệt sức')
  assert.equal(get().bank.transactions.length,1)
  assert(!get().emergencyRest())
  assert(pay(1).error)
  get().newRun(false,{name:'Cũ'})
  assert.equal(get().farm.health,80)
  assert.equal(get().resumeRun(0,{name:'Mới'}).name,'Cũ')
  assert.equal(get().run.ending.reason,'Kiệt sức')
})

test('Quá tải hai lần sau khi đã phục hồi, tải lại không mất dấu',async()=>{
  set({stress:99})
  get().digLotus(50)
  assert.equal(get().run.strikes,1)
  assert(!get().digLotus(50))
  act('service',{id:'bath'})
  assert.equal(get().stress,80)
  assert(!get().digLotus(50))
  act('service',{id:'walk'})
  assert(!get().stressState.isOverloaded)
  await reload()
  set({stress:99})
  assert(!get().digLotus(50))
  get().digLotus(50,99,false,true)
  assert.equal(get().run.ending.reason,'Quá tải kéo dài')
})

for(const money of [499,500]) test('Thu trọ cũ trước với '+money+' ¥',async()=>{
  run({due:500})
  farm({money})
  act('end')
  await reload()
  act('end')
  assert.equal(get().bank.transactions.length,1)
  assert.equal(get().farm.money,0)
  assert.equal(get().run.ending?.reason,money<500?'Mất chỗ ở':undefined)
  if(money===500){
    act('next')
    assert.equal(get().run.due,2000)
    farm({money:2000})
    act('service',{id:'rent'})
    assert.equal(get().run.due,0)
  }
})

for(const money of [2999,3000]) test('Tuần 50, số dư trước trọ '+money+' ¥',()=>{
  run({week:50})
  farm({money})
  set(s=>({bank:{...s.bank,debt:1000,paid:499000}}))
  act('end')
  act('next')
  assert.equal(get().run.week,50)
  pay(get().farm.money)
  act('next')
  if(money===2999) assert.equal(get().run.ending.reason,'Quá hạn khoản vay')
  else assert.equal(get().run.week,51)
})

test('Sinh hoạt kiểm tra giới hạn, hồi thực tế, thời gian chờ và lượt',()=>{
  assert(service(get(),'cook').error)
  act('service',{id:'bath'})
  assert.equal(get().farm.money,3300)
  assert(service(get(),'bath').error)
  assert(service(get(),'walk').error)
  run({left:1})
  assert(service(get(),'sleep').error)
  assert(!visit('depart',{place:'fuji',plan:[]}))
  act('service',{id:'clinic'})
  assert.equal(get().farm.health,100)
  assert.equal(get().run.left,1)
})

test('Hành trình đổi đời dừng thu trọ, bản cũ dùng Tự do',async()=>{
  farm({money:2500000})
  pay(500000)
  pay(2000000,'family')
  assert(!get().run.challenge)
  const saved=JSON.parse(save)
  delete saved.state.run
  save=JSON.stringify(saved)
  await reload()
  assert(!get().run.challenge)
  assert.equal(get().bank.sent,2000000)
})

for (const place of available) test(place.name+' · trả TP một lần, lưu đề và thưởng sao',async()=>{
  farm({money:place.fare})
  run({left:2})
  set({stress:80})
  assert(visit('depart',{place:place.id,plan:['special']}))
  assert(visit('arrive'))
  assert(visit('start',{action:'special'}))
  const seed=get().travel.active.seed
  await reload()
  assert.equal(get().travel.active.seed,seed)
  assert.equal(get().travel.active.tp,4)
  assert(!visit('finish',{result:{score:101}}))
  assert(visit('finish',{result:{score:85}}))
  assert(!visit('start',{action:'special'}))
  assert(visit('end'))
  const local=get().travel.progress[place.id]
  assert.equal(local.sticker,place.sticker)
  assert.equal(local.scores.special,85)
  assert.equal(local.done.length,0)
  assert.equal(get().travel.history[0].stars,3)
  assert(get().run.closing)
  if(place.id==='kyoto')assert.equal(get().stress,44)
})
