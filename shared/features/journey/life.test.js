import test from 'node:test'
import assert from 'node:assert/strict'
import { initialLotus, lotusActions, lotusState } from '../../lotus.js'
import { quote, settleJob } from './rules.js'
import { conversations, goodLoads, themeFor, weekendChoice } from './life.js'
import { familyDialogue } from '../stress/stressRules.js'
import { hasRepairs } from '../bank/bankRules.js'

function game(run={}, saved=initialLotus()) {
  let s={ ...saved, run:{ ...saved.run,...run } }
  const actions=lotusActions(patch=>{s={...s,...patch}},()=>s)
  const job=(action,data)=>actions.journey(action,s.run.seq,data)
  function shift(rush=false, count=5) {
    job('start',{id:'load',rush})
    for (let i=0;i<count;i++) {
      const task=s.run.shift.tasks[i]
      job('answer',{choice:task.valid.indexOf(true)})
      if (i<4) job('continue')
    }
    const before=s
    job('submit')
    return before
  }
  return {
    actions,job,shift,get:()=>s,go:place=>actions.arrive(place,s.run.seq),
    act:(action,value)=>actions.districtLife(action,s.run.seq,value),
  }
}

test('Sáu tình huống chỉ mở tại đúng địa điểm, lớp học chỉ ôn câu đã gặp',()=>{
  const g=game({place:'classroom'})
  const before=g.get()
  assert.equal(conversations.length,6)
  assert.equal(new Set(conversations.map(c=>c.id)).size,6)
  for (const c of conversations) {
    assert.equal(g.act(c.id,c.correct),false)
    g.go(c.place)
    assert.equal(g.act(c.id,2),false)
    assert.ok(g.act(c.id,1-c.correct))
    assert.equal(g.get().run.life.phrases[c.id],'seen')
    g.go('classroom')
    assert.ok(g.act(c.id,c.correct))
    assert.equal(g.act(c.id,c.correct),false)
    assert.equal(g.act(c.id,1-c.correct),false)
    assert.equal(g.get().run.life.phrases[c.id],'learned')
  }
  assert.equal(g.get().study,before.study)
  assert.equal(g.get().bank,before.bank)
  assert.equal(g.get().farm,before.farm)
  assert.equal(g.get().run.left,20)
  for (const id of ['factory','delivery','office']) assert.match(quote(g.get(),id).error,/Kana/)
  const loaded=game({},JSON.parse(JSON.stringify(lotusState(g.get()))))
  assert.deepEqual(loaded.get().run.life,g.get().run.life)
  assert.equal(game().get().run.life,undefined)
})

test('Hai ca qua hai tuần, thưởng đa nghề, lệnh cũ và huy hiệu chỉ một lần',t=>{
  t.mock.method(Date,'now',()=>1700000000000)
  const g=game({place:'depot',left:1,good:['office','factory']})
  assert.equal(g.act('mentor','labels'),false)
  const before=g.shift()
  const expected=settleJob(before,'load',false,5)
  assert.ok(g.get().run.receipt.bonus)
  assert.deepEqual(g.get().bank,expected.bank)
  assert.deepEqual(g.get().farm,expected.farm)
  assert.equal(g.get().run.week,2)
  assert.equal(goodLoads(g.get().run),1)
  g.actions.journey('submit',before.run.seq)
  assert.equal(goodLoads(g.get().run),1)
  g.shift(false,4)
  assert.equal(goodLoads(g.get().run),1)
  g.shift()
  const paid=g.get()
  assert.equal(goodLoads(paid.run),2)
  g.go('room')
  assert.equal(g.act('mentor','labels'),false)
  g.go('depot')
  assert.equal(g.act('mentor','cash'),false)
  assert.ok(g.act('mentor','labels'))
  assert.equal(g.act('mentor','weight'),false)
  assert.equal(g.get().bank,paid.bank)
  assert.equal(g.get().farm,paid.farm)
  assert.equal(g.get().run.left,paid.run.left)
})

test('Ô cũ chỉ ghi nhận một ca nếu thẻ và danh sách nghề trong tuần trùng nhau',()=>{
  assert.equal(goodLoads({good:['load'],firstShift:{result:{score:4}}}),1)
  assert.equal(goodLoads({good:[],firstShift:{result:{score:3}}}),0)
  const g=game({good:['load'],place:'depot'})
  g.shift()
  assert.ok(g.act('mentor','weight'))
})

for (const challenge of [true,false]) {
  test('Ảnh lễ hội thuộc tuần vừa kết thúc · '+(challenge?'Thử thách':'Tự do'),()=>{
    const g=game({place:'river',left:1,week:4,challenge})
    assert.equal(g.act('festival',3),false)
    assert.ok(g.act('festival',4))
    const state=g.get()
    assert.equal(state.stress,24) // −4 at the river, +8 for missing bedtime.
    assert.equal(state.run.life.photos[themeFor(4)],4)
    assert.equal(g.act('festival',4),false)
    if (challenge) {
      assert.ok(state.run.closing)
      assert.equal(state.farm.money,2500)
      assert.equal(g.act('mentor','weight'),false)
      g.job('next')
    }
    assert.equal(g.get().run.week,5)
    assert.equal(g.get().run.left,20)
    assert.equal(weekendChoice(g.get().run),null)
    assert.equal(g.act('festival',5),false)
    assert.notEqual(themeFor(5),themeFor(4))
  })
}

test('Ca gấp và đi hội chỉ ghi một lựa chọn, nộp sớm không khóa lựa chọn',()=>{
  const g=game({place:'depot',left:4})
  assert.equal(g.act('festival',1),false)
  g.shift(true,4)
  assert.equal(goodLoads(g.get().run),0)
  assert.equal(weekendChoice(g.get().run),null)
  g.shift(true)
  g.go('river')
  assert.equal(weekendChoice(g.get().run),'rush')
  assert.equal(g.act('festival',1),false)
  const h=game({place:'river',left:4},{...initialLotus(),stress:0})
  assert.ok(h.act('festival',1))
  assert.equal(h.act('festival',1),false)
  assert.equal(h.get().run.left,3)
  h.go('depot')
  h.shift(true)
  assert.equal(weekendChoice(h.get().run),'river')
  assert.equal(h.get().run.left,2)
})

test('Mốc sửa nhà từ sổ ngân hàng, không gửi lại hoặc phát thư hai lần',()=>{
  const s=initialLotus()
  s.bank={...s.bank,paid:500000,debt:0,sent:299999}
  const g=game({},s)
  assert.equal(hasRepairs(g.get().bank.sent),false)
  const transfer={type:'family',amount:1,balance:s.farm.money,revision:0}
  g.actions.confirmPayment(transfer)
  assert.ok(hasRepairs(g.get().bank.sent))
  assert.ok(g.actions.confirmPayment(transfer).error)
  assert.equal(g.get().bank.sent,300000)
  assert.equal(g.get().bank.transactions.length,1)
  assert.deepEqual(g.get().bank.messages.filter(m=>m==='repairs'),['repairs'])
  const old=JSON.parse(JSON.stringify(lotusState(g.get())))
  assert.match(familyDialogue(old)[0],/Mái nhà/)
  assert.match(familyDialogue({...old,stress:80})[0],/áp lực/)
  assert.match(familyDialogue({...old,bank:{sent:1000000}})[0],/nhà mới/)
})
