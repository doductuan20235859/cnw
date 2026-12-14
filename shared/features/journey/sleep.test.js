import test from 'node:test'
import assert from 'node:assert/strict'
import { initialLotus, lotusActions, lotusState } from '../../lotus.js'
import { gameTime } from './calendar.js'
import { service, quote } from './rules.js'

function game(run={},extra={}) {
  const s=initialLotus()
  let state={ ...s,...extra,run:{...s.run,...run} }
  const actions=lotusActions(patch=>{state={...state,...(typeof patch==='function'?patch(state):patch)}},()=>state)
  return {
    get:()=>state, actions, clock:()=>gameTime(state.run).time,
    go:place=>actions.arrive(place,state.run.seq),
    do:id=>actions.journey('service',state.run.seq,{id}),
  }
}

test('Ăn và học chỉ tính phút khi hoàn tất, giữ phần phút dư khi sang buổi',()=>{
  const g=game({minutes:310})
  assert.equal(g.clock(),'12:10')
  g.do('meal')
  assert.equal(g.clock(),'12:40')
  assert.equal(g.get().farm.money,4200)
  assert.equal(g.get().farm.health,96)
  const paid=g.get()
  g.actions.journey('service',0,{id:'meal'})
  g.do('night')
  assert.equal(g.get(),paid)
  g.do('read')
  assert.equal(g.clock(),'13:25')
  assert.equal(g.get().run.left,19)
  assert.equal(g.get().study,paid.study)
  const restored=JSON.parse(JSON.stringify(lotusState(g.get())))
  assert.equal(gameTime(restored.run).time,'13:25')
})

test('Thức tới 23 giờ, hai đêm liên tiếp gây ốm, ngủ hai đêm hồi phục miễn phí',()=>{
  const g=game({left:18,minutes:195})
  g.do('read')
  assert.equal(g.clock(),'07:00')
  assert.equal(g.get().stress,28)
  assert.equal(g.get().run.sleep.late,1)
  for (let i=0;i<3;i++) g.do('walk')
  assert.equal(g.get().run.sleep.ill,true)
  assert.equal(g.get().farm.health,60)
  for (let day=0;day<2;day++) {
    // Reading is available even when Stress is already zero.
    for (let i=0;i<16;i++) g.do('read')
    assert.equal(g.clock(),'19:00')
    g.do('night')
    assert.equal(g.get().run.sleep.ill,day===0)
  }
  assert.equal(g.get().run.sleep.late,0)
  assert.equal(g.get().farm.money,4500)
})

test('Bệnh viện và hiệu thuốc trừ tiền một lần, không mua sai địa điểm hoặc khi khỏe',()=>{
  for (const [place,price,time] of [['pharmacy',550,'07:20'],['clinic',2500,'08:30']]) {
    const g=game({sleep:{ill:true,late:2}})
    assert.ok(service(g.get(),'pharmacy').error)
    g.go(place)
    g.do(place)
    assert.equal(g.get().run.sleep.ill,false)
    assert.equal(g.get().farm.money,4500-price)
    assert.equal(g.clock(),time)
    g.do('pharmacy')
    assert.equal(g.get().bank.transactions.length,1)
  }
  const g=game({place:'pharmacy',sleep:{ill:true,late:2}},{farm:{...initialLotus().farm,money:549}})
  const before=g.get()
  g.do('pharmacy')
  assert.equal(g.get(),before)
})

test('Ngủ tối Chủ nhật chốt tuần đúng một lần, không phát sinh phạt',()=>{
  const g=game({challenge:true,left:1,minutes:290})
  assert.equal(g.clock(),'22:50')
  g.do('night')
  assert.equal(g.get().run.closing,true)
  assert.equal(g.get().stress,5)
  g.do('night')
  assert.equal(g.get().farm.money,2500)
  g.actions.journey('next',g.get().run.seq)
  assert.equal(g.clock(),'07:00')
  assert.equal(g.get().run.week,2)
})

test('Dự báo ca đêm khớp Stress thực và biên lai khi có bệnh',()=>{
  const g=game({left:18,sleep:{late:1}})
  const before=g.get()
  const q=quote(before,'load')
  g.actions.journey('start',0,{id:'load'})
  g.actions.journey('submit',1)
  const after=g.get()
  assert.equal(after.stress,q.risk)
  assert.equal(after.run.receipt.delta,after.stress-before.stress)
  assert.equal(after.run.receipt.hp,before.farm.health-after.farm.health)
  assert.equal(after.run.sleep.ill,true)
})

test('Sang tuần giữ chuỗi thức khuya, kết tuần sớm ngắt chuỗi nhưng không tự chữa bệnh',()=>{
  const g=game({challenge:true,left:1,minutes:260})
  g.do('read')
  assert.equal(g.get().run.sleep.late,1)
  g.actions.journey('next',g.get().run.seq)
  assert.equal(g.get().run.sleep.late,1)
  g.actions.journey('end',g.get().run.seq)
  assert.equal(g.get().run.sleep.late,0)
  const sick=game({challenge:true,sleep:{late:2,rested:0,ill:true}})
  sick.actions.journey('end',sick.get().run.seq)
  assert.equal(sick.get().run.sleep.ill,true)
})

test('Chủ nhật chỉ có hai buổi, hoạt động buổi sáng không tính là thức khuya',()=>{
  const g=game({left:2,minutes:585})
  g.do('read')
  assert.equal(g.clock(),'18:30')
  assert.equal(g.get().run.sleep,undefined)
  g.do('night')
  assert.equal(g.clock(),'07:00')
  assert.equal(g.get().run.week,2)
})
