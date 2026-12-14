import test from 'node:test'
import assert from 'node:assert/strict'
import { activityPath, changes, checkActivity, currentPlace, interpolate, perform, places, stands, travelPath } from './paths.js'

const storage = new Map()
globalThis.window = { localStorage: {
  getItem: key=>storage.get(key) ?? null,
  setItem: (key,value)=>storage.set(key,value),
} }
const {useGameStore:store} = await import('../../stores/gameStore.js')
const get = store.getState
const arrive = destination=>get().arrive(destination,get().run.seq)
const stats = s=>[s.farm.money,s.farm.health,s.stress,s.run.left]
const saved = ()=>JSON.parse(storage.get('xkld-simulator-demo')).state

test('Old saves start at home, all six directed trips have continuous endpoints',()=>{
  assert.equal(currentPlace({}),'room')
  assert.equal(currentPlace({place:'unknown'}),'room')
  for (const origin in places) for (const dest in places) {
    const path = travelPath(origin,dest)
    if (origin===dest) {
      assert.deepEqual(path,[])
      continue
    }
    assert.deepEqual(path[0].points[0],stands[origin])
    assert.deepEqual(path.at(-1).points.at(-1),stands[dest])
    assert.ok(path.reduce((ms,step)=>ms+step.duration,0)<=3000)
    for (const {points} of path) {
      assert.deepEqual(interpolate(points,0).at,points[0])
      for (const t of [0,.2,.6,1]) {
        const {at} = interpolate(points,t)
        assert.ok(at.every(v=>v>=0 && v<=100))
      }
    }
  }
  const outward = travelPath('room','park')
  assert.deepEqual(outward.map(s=>s.place),['room','alley','park'])
  assert.deepEqual(travelPath('park','room'),outward.toReversed().map(s=>({...s,points:s.points.toReversed()})))
})

test('Rest, transit, optional greeting and park loop use actual store totals',()=>{
  get().newRun(true)
  const start = get()
  assert.ok(checkActivity(start,'walk'))
  assert.deepEqual(stats(start),[4500,80,20,20])
  perform(get(),'rest')
  assert.equal(changes(start,get()),'+10 HP · −5 Stress')
  assert.ok(perform(get(),'rest').error)
  arrive('alley')
  assert.ok(perform(get(),'greet').text)
  arrive('park')
  assert.deepEqual(stats(get()),[4500,90,15,20])
  assert.ok(checkActivity(get(),'call'))
  const before = get()
  perform(get(),'walk')
  assert.equal(changes(before,get()),'−4 HP · −12 Stress · −1 lượt')
  assert.deepEqual(stats(saved()),[4500,86,3,19])
  assert.equal(saved().run.place,'park')
  const loop = activityPath('walk',get().home)
  assert.deepEqual(loop.points.at(-1),loop.points[0])
  arrive('room')
  assert.equal(perform(get(),'call').dialogue.length,2)
  assert.equal(get().stress,0)
  assert.deepEqual(stats(get()),[4500,86,0,19])
})

test('Location belongs to each save slot and never overrides a shift',()=>{
  get().newRun(true)
  arrive('park')
  get().newRun(false,{name:'Minh'})
  assert.equal(currentPlace(get().run),'room')
  arrive('alley')
  assert.equal(get().resumeRun(0,{name:'Linh'}).name,'Minh')
  assert.equal(currentPlace(get().run),'park')
  assert.equal(currentPlace(saved().archives[0].run),'alley')
  get().journey('start',get().run.seq,{id:'load'})
  assert.ok(get().run.shift)
  arrive('room')
  assert.equal(currentPlace(get().run),'park')
  assert.ok(checkActivity(get(),'walk'))
})

test('Rejected actions do not spend anything, including the last turn',()=>{
  get().newRun(true)
  get().changeFurniture('futon','store')
  assert.ok(perform(get(),'rest').error)
  assert.ok(perform(get(),'cook').error)
  store.setState({run:{...get().run,left:1},farm:{...get().farm,health:4}})
  assert.ok(perform(get(),'sleep').error)
  arrive('park')
  assert.ok(perform(get(),'walk').error)
  assert.deepEqual(stats(get()),[4500,4,20,1])
  store.setState({farm:{...get().farm,health:5}})
  const oldSeq = get().run.seq
  perform(get(),'walk')
  assert.ok(get().run.closing)
  assert.deepEqual(stats(get()),[2500,1,8,0])
  assert.ok(perform(get(),'walk').error)
  get().journey('next',get().run.seq)
  get().arrive('room',oldSeq)
  assert.equal(currentPlace(get().run),'park')
  assert.equal(get().run.left,20)
})

test('Changing equipment updates sleep and cooking without duplicating transactions',()=>{
  get().newRun(true)
  store.setState({farm:{...get().farm,health:10,money:50000}})
  get().changeFurniture('single','buy')
  get().changeFurniture('fridge','buy')
  assert.equal(activityPath('rest',get().home).at[1],80)
  perform(get(),'rest')
  assert.equal(get().farm.health,35)
  const before = get()
  perform(get(),'cook')
  assert.equal(get().bank.transactions.length,before.bank.transactions.length+1)
  assert.equal(get().farm.money,before.farm.money-600)
  assert.equal(get().farm.health,67)
  get().changeFurniture('fridge','store')
  assert.ok(perform(get(),'cook').error)
  assert.equal(get().run.left,19)
})

test('One household call, entertainment cooldown and emergency recovery remain independent',()=>{
  get().newRun(true)
  get().changeFurniture('radio','buy')
  perform(get(),'call')
  assert.ok(perform(get(),'call').error)
  perform(get(),'radio')
  assert.equal(get().stress,7)
  assert.ok(perform(get(),'radio').error)
  store.setState({farm:{...get().farm,health:2}})
  perform(get(),'emergency')
  assert.ok(perform(get(),'recover').error)
  store.setState({stressState:{...get().stressState,emergencyUntil:Date.now()-1}})
  perform(get(),'recover')
  assert.equal(get().farm.health,20)
  assert.equal(get().run.left,20)
})
