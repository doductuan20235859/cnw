import test from 'node:test'
import assert from 'node:assert/strict'
import {initialLotus, lotusActions, lotusState} from '../../lotus.js'
import {mainQuest} from './mainQuest.js'

test('Nhiệm vụ chính theo lời mời, đủ ca thật, nhận thẻ và dự định từng ô',()=>{
  let s=initialLotus()
  const actions=lotusActions(p=>{s={...s,...p}},()=>s)
  const next=()=>mainQuest(s).active?.id
  const go=place=>actions.arrive(place,s.run.seq)
  const shift=(name,data)=>actions.journey(name,s.run.seq,data)
  assert.equal(next(),'neighbor')
  go('alley')
  actions.firstShift('work',s.run.seq)
  assert.equal(next(),'shift')
  go('depot')
  shift('start',{id:'load'})
  shift('submit')
  assert.equal(next(),'shift')
  shift('start',{id:'load'})
  for(let i=0;i<5;i++){
    shift('answer',{choice:s.run.shift.tasks[i].valid.indexOf(true)})
    shift(i===4?'submit':'continue')
  }
  assert.equal(next(),'card')
  go('room')
  actions.firstShift('journal',s.run.seq)
  assert.equal(next(),'goal')
  actions.future('goal',s.run.seq,'growth')
  assert.equal(next(),'skill')
  go('classroom')
  actions.future('skill',s.run.seq,'train')
  assert.equal(next(),'family')
  go('room')
  actions.future('family',s.run.seq,'shop')
  assert.equal(next(),'firstPayment')
  const restored=JSON.parse(JSON.stringify(lotusState(s)))
  assert.deepEqual(mainQuest(restored),mainQuest(s))
  assert.equal(mainQuest(initialLotus()).completed,0)
})

test('Trả nợ, gửi tiền, hai kết cục đều hoàn thành và không phát thưởng lặp',()=>{
  const s=initialLotus()
  s.run={...s.run,firstShift:{result:{},card:'wall'},future:{goal:'roots',skill:'train',family:'shop'}}
  const next=()=>mainQuest(s).active?.id
  s.bank={...s.bank,debt:100}
  assert.equal(next(),'debt')
  s.bank.debt=0
  assert.equal(next(),'transfer')
  s.bank.sent=1999999
  assert.equal(next(),'homeFund')
  s.bank.sent++
  assert.equal(next(),'ending')
  for (const route of ['return','stay']) {
    s.run.future.ending={route}
    const before=structuredClone(s)
    assert.equal(mainQuest(s).completed,11)
    assert.equal(next(),undefined)
    assert.deepEqual(s,before)
  }
})
