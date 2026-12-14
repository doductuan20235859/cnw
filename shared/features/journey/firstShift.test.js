import test from 'node:test'
import assert from 'node:assert/strict'
import { initialLotus, lotusActions, lotusState } from '../../lotus.js'
import { settleJob } from './rules.js'

function game(saved=initialLotus()) {
  let state = saved
  const get = ()=>state
  const actions = lotusActions(patch=>{ state={ ...state,...patch } },get)
  return {
    get, actions,
    story:action=>actions.firstShift(action,state.run.seq),
    go:place=>actions.arrive(place,state.run.seq),
    job:(action,data)=>actions.journey(action,state.run.seq,data),
  }
}

function play(g, count=5) {
  g.job('start',{id:'load'})
  for (let i=0;i<count;i++) {
    const { tasks, index } = g.get().run.shift
    g.job('answer',{choice:tasks[index].valid.indexOf(true)})
    if (i<4) g.job('continue')
  }
}

test('Thư mời trên ô cũ, để sau, ghim lại và ghi nhớ cuộc gặp theo từng ô',()=>{
  const g=game()
  const before=g.get()
  assert.equal(g.story('hide'),true)
  assert.equal(g.story('pin'),true)
  assert.equal(g.story('japanese'),false)
  assert.equal(g.story('wall'),false)
  assert.equal(g.story('unknown'),false)
  assert.equal(g.actions.firstShift('hide',0),false)
  assert.ok(g.go('alley'))
  assert.ok(g.story('japanese'))
  assert.ok(g.story('hide'))
  const restored=game(JSON.parse(JSON.stringify(lotusState(g.get()))))
  assert.equal(restored.story('work'),false)
  assert.equal(restored.get().run.firstShift.tip,'japanese')
  assert.equal(restored.get().run.firstShift.pinned,false)
  assert.equal(game().get().run.firstShift,undefined)
  for (const key of ['study','farm','bank','stress','home','travel']) {
    assert.deepEqual(restored.get()[key],before[key])
  }
  assert.equal(restored.get().run.left,20)
})

test('Chưa nhận lời, chỉ ghé kho, đang làm hoặc nộp sớm đều chưa nhận thẻ',()=>{
  const g=game()
  g.story('hide')
  g.go('depot')
  play(g)
  g.job('submit')
  assert.equal(g.get().run.firstShift.result,undefined)
  g.story('pin')
  assert.equal(g.get().run.firstShift.result,undefined)
  play(g,4)
  assert.equal(g.get().run.shift.index,4)
  assert.equal(g.story('hide'),false)
  g.job('submit')
  assert.equal(g.get().run.firstShift.result,undefined)
  assert.equal(g.get().run.left,18)
  g.go('room')
  assert.equal(g.story('journal'),false)
})

for (const challenge of [false,true]) {
  test('Nhận lương cuối tuần, giữ thẻ qua chốt tuần · '+(challenge?'Thử thách':'Tự do'),t=>{
    t.mock.method(Date,'now',()=>1700000000000)
    const s=initialLotus()
    Object.assign(s.run,{challenge,week:7,left:1})
    const g=game(s)
    g.story('pin')
    g.go('depot')
    play(g)
    const before=g.get()
    const expected=settleJob(before,'load',false,5)
    g.job('submit')
    const paid=g.get()
    const { firstShift }=paid.run
    assert.deepEqual(firstShift.result,{week:7,score:5,wage:expected.run.receipt.wage})
    assert.equal(firstShift.tip,undefined)
    for (const key of ['farm','stress','stressState','bank','study']) {
      assert.deepEqual(paid[key],expected[key] ?? before[key])
    }
    g.actions.journey('submit',before.run.seq)
    assert.equal(g.get(),paid)
    if (challenge) {
      assert.equal(g.story('journal'),false)
      g.job('next')
    }
    assert.equal(g.get().run.week,8)
    assert.equal(g.story('wall'),false)
    g.go('room')
    assert.ok(g.story('journal'))
    assert.equal(g.story('wall'),false)
    g.go('depot')
    play(g)
    g.job('submit')
    assert.deepEqual(g.get().run.firstShift,{...firstShift,card:'journal'})
  })
}

test('Ca dưới 4/5 vẫn có kỷ niệm, không thay đổi kết thúc tuần 50',()=>{
  const s=initialLotus()
  Object.assign(s.run,{challenge:true,week:50,left:1})
  const g=game(s)
  g.go('alley')
  g.story('work')
  g.go('depot')
  g.job('start',{id:'load'})
  // Fix the choices instead of relying on a random task having a wrong option.
  for (let i=0;i<5;i++) {
    const task=g.get().run.shift.tasks[i]
    task.valid=[true,false,false]
    g.job('answer',{choice:i<3?0:1})
    if (i<4) g.job('continue')
  }
  g.job('submit')
  assert.equal(g.get().run.firstShift.result.score,3)
  assert.ok(g.get().run.closing)
  assert.equal(g.story('wall'),false)
  assert.equal(g.go('room'),false)
})
