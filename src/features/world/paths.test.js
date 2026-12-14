import { district, vendorFor, servicesAt, workplaces, foodShops } from '../../../shared/features/journey/district.js'
import { foods } from '../../../shared/features/job/lotusRules.js'
import { localServices, jobs } from '../../../shared/features/journey/rules.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { planActivity, activityPath, changes, checkActivity, currentPlace, interpolate, perform, places, stands, travelPath } from './paths.js'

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

test('Old saves start at home, all 650 directed trips have continuous endpoints',()=>{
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

test('Rest, transit, optional greeting and park loop use actual store totals',async()=>{
  get().newRun(true)
  const start = get()
  assert.ok(checkActivity(start,'walk'))
  assert.deepEqual(stats(start),[4500,80,20,20])
  await perform(get(),'rest')
  assert.equal(changes(start,get()),'+10 HP · −5 Stress')
  assert.ok((await perform(get(),'rest')).error)
  arrive('alley')
  assert.ok((await perform(get(),'greet')).text)
  assert.equal(get().run.minutes,65)
  arrive('park')
  assert.deepEqual(stats(get()),[4500,90,15,20])
  assert.ok(checkActivity(get(),'call'))
  const before = get()
  await perform(get(),'walk')
  assert.equal(changes(before,get()),'−4 HP · −12 Stress · −1 lượt')
  assert.deepEqual(stats(saved()),[4500,86,3,19])
  assert.equal(saved().run.place,'park')
  const loop = activityPath('walk',get().home)
  assert.deepEqual(loop.points.at(-1),loop.points[0])
  arrive('room')
  assert.equal((await perform(get(),'call')).dialogue.length,2)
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

test('Rejected actions do not spend anything, including the last turn',async()=>{
  get().newRun(true)
  get().changeFurniture('futon','store')
  assert.ok((await perform(get(),'rest')).error)
  assert.ok((await perform(get(),'cook')).error)
  store.setState({run:{...get().run,left:1},farm:{...get().farm,health:4}})
  assert.ok((await perform(get(),'sleep')).error)
  arrive('park')
  assert.ok((await perform(get(),'walk')).error)
  assert.deepEqual(stats(get()),[4500,4,20,1])
  store.setState({farm:{...get().farm,health:5}})
  const oldSeq = get().run.seq
  await perform(get(),'walk')
  assert.ok(get().run.closing)
  assert.deepEqual(stats(get()),[2500,1,16,0]) // Walk at 18:00 crosses bedtime (+8 Stress).
  assert.ok((await perform(get(),'walk')).error)
  get().journey('next',get().run.seq)
  get().arrive('room',oldSeq)
  assert.equal(currentPlace(get().run),'park')
  assert.equal(get().run.left,20)
})

test('Changing equipment updates sleep and cooking without duplicating transactions',async()=>{
  get().newRun(true)
  store.setState({farm:{...get().farm,health:10,money:50000}})
  get().changeFurniture('single','buy')
  get().changeFurniture('fridge','buy')
  assert.equal(activityPath('rest',get().home).at[1],80)
  await perform(get(),'rest')
  assert.equal(get().farm.health,35)
  const before = get()
  await perform(get(),'cook')
  assert.equal(get().bank.transactions.length,before.bank.transactions.length+1)
  assert.equal(get().farm.money,before.farm.money-600)
  assert.equal(get().farm.health,67)
  get().changeFurniture('fridge','store')
  assert.ok((await perform(get(),'cook')).error)
  assert.equal(get().run.left,19)
})

test('One household call, entertainment cooldown and emergency recovery remain independent',async()=>{
  get().newRun(true)
  get().changeFurniture('radio','buy')
  await perform(get(),'call')
  assert.ok((await perform(get(),'call')).error)
  await perform(get(),'radio')
  assert.equal(get().stress,7)
  assert.ok((await perform(get(),'radio')).error)
  store.setState({farm:{...get().farm,health:2}})
  await perform(get(),'emergency')
  assert.ok((await perform(get(),'recover')).error)
  store.setState({stressState:{...get().stressState,emergencyUntil:Date.now()-1}})
  await perform(get(),'recover')
  assert.equal(get().farm.health,20)
  assert.equal(get().run.left,20)
})

test('All 26 places have a route to their activity and back, with all jobs covered',()=>{
  assert.equal(Object.keys(district).length,26)
  assert.equal(new Set(Object.values(district).map(d=>d.number)).size,26)
  assert.deepEqual(Object.keys(workplaces).sort(),Object.keys(jobs).sort())
  for(const [id,site] of Object.entries(district)) {
    if (!site.approach) continue
    const plan=planActivity(site.action,id,get().home,site.trail.at(-2))
    assert.deepEqual(plan.at,site.approach.at(-1),id)
    assert.deepEqual(plan.back.at(-1),stands[id],id)
  }
})

test('Fashion goes directly to the boutique, from rack to register to mirror',async()=>{
  get().newRun(false)
  assert.deepEqual(travelPath('room','boutique').map(s=>s.place),['room','alley','street','boutique'])
  arrive('market')
  const before=get()
  assert.ok((await perform(before,'outfit:rain')).error)
  assert.equal(get().run,before.run)
  arrive('boutique')
  assert.ok(checkActivity(get(),'outfit:constructor'))
  assert.ok(checkActivity(get(),'food:6'))
  const plan=planActivity('outfit:rain','boutique',get().home,district.boutique.approach.at(-1))
  assert.deepEqual(plan.at,[43,45])
  assert.deepEqual(plan.after.at(-1),[70,53])
  assert.deepEqual(plan.back[0],plan.after.at(-1))
  assert.ok((await perform(get(),'outfit:rain')).text)
  assert.ok((await perform(get(),'outfit:rain')).error)
  assert.equal(saved().farm.money,3300)
  assert.equal(saved().run.minutes,15)
  assert.equal(saved().run.wardrobe.top,'rain')
  assert.equal(saved().bank.transactions.length,1)
})

test('Food orders leave the till before eating, restaurant meals are seated',()=>{
  for (const [place,id,pose] of [['store',6,'eat'],['supermarket',6,'snack'],['diner',1,'eat']]) {
    const {path,at,after,back}=planActivity('food:'+id,place,get().home,stands[place])
    if (place==='diner') {
      assert.equal(path.pose,pose)
      assert.equal(after,undefined)
    } else {
      assert.equal(path.pose,'reach')
      assert.equal(path.after.pose,pose)
      assert.notDeepEqual(at,after.at(-1))
      assert.deepEqual(after.at(-1),back[0])
    }
  }
})

test('Park to sandwich via the street charges once, honors actual store balances and keeps 19 turns',async()=>{
  get().newRun(true)
  await perform(get(),'rest')
  arrive('park')
  await perform(get(),'walk')
  assert.ok((await perform(get(),'food:6')).error)
  arrive('store')
  assert.deepEqual(stats(saved()),[4500,86,3,19])
  const before=get()
  assert.equal(checkActivity({...before,farm:{...before.farm,money:389}},'food:6'),'Thiếu tiền')
  assert.ok(!checkActivity({...before,farm:{...before.farm,money:390}},'food:6'))
  assert.deepEqual(await perform(get(),'food:6'),{gained:11,recovered:0})
  assert.deepEqual(stats(saved()),[4110,97,3,19])
  assert.equal(saved().bank.transactions.length,1)
})

test('Each of 15 foods has a vendor, including the supermarket. Fridge and recovery caps apply',async()=>{
  assert.equal(foods.length,15)
  for (const [index,food] of foods.entries()) {
    get().newRun(false)
    const vendor=vendorFor('room',index)
    arrive(vendor)
    assert.ok(foodShops[vendor].includes(index))
    assert.ok((await perform(get(),'food:'+index)).gained>0)
    assert.equal(get().farm.money,4500-food.price)
  }
  get().newRun(true)
  arrive('supermarket')
  const s=get()
  store.setState({home:{...s.home,equipped:{...s.home.equipped,fridge:'fridge'}}})
  assert.ok((await perform(get(),'food:6')).gained>11)
  store.setState({farm:{...get().farm,health:99}})
  assert.equal((await perform(get(),'food:6')).gained,1)
  assert.ok((await perform(get(),'food:6')).error)
  assert.ok((await perform(get(),'food:0')).recovered>0)
})

test('Clinic and bath honor the original prices and cooldown',async()=>{
  get().newRun(true)
  arrive('bath')
  assert.ok((await perform(get(),'clinic')).error)
  await perform(get(),'bath')
  assert.deepEqual(stats(saved()),[3300,90,0,20])
  assert.ok(checkActivity(get(),'bath',get().run.bath-1))
  assert.ok(!checkActivity(get(),'bath',get().run.bath))
  arrive('clinic')
  await perform(get(),'clinic')
  assert.deepEqual(stats(saved()),[800,100,0,20])
})

test('Local services require the right place, stress, cash and turns',async()=>{
  for(const [id,[,price,,relief,turns]] of Object.entries(localServices)) {
    get().newRun(true)
    assert.ok((await perform(get(),id)).error)
    arrive(servicesAt[id])
    const s=get()
    assert.ok(checkActivity({...s,stress:0},id))
    if (price) assert.ok(checkActivity({...s,farm:{...s.farm,money:price-1}},id))
    if (turns) assert.ok(checkActivity({...s,run:{...s.run,left:0}},id))
    await perform(get(),id)
    assert.deepEqual(stats(saved()),[4500-price,80,20-relief,20-turns])
    if (price) assert.equal(saved().bank.transactions.length,1)
  }
})

test('Weekly actions are scoped to the save slot and reopen in both modes on week two',async()=>{
  for (const challenge of [true,false]) {
    get().newRun(challenge)
    for(const id of ['wash','post','wish']) {
      arrive(servicesAt[id])
      await perform(get(),id)
      assert.ok((await perform(get(),id)).error)
    }
    assert.deepEqual(stats(saved()),[3900,80,6,20])
    get().newRun(!challenge,{name:'Linh'})
    arrive('shrine')
    assert.ok(!checkActivity(get(),'wish'))
    get().resumeRun(get().archives.length-1,{name:'Minh'})
    assert.ok(checkActivity(get(),'wish'))
    store.setState({run:{...get().run,left:1}})
    arrive('river')
    await perform(get(),'river')
    if (challenge) get().journey('next',get().run.seq)
    assert.equal(get().run.week,2)
    assert.deepEqual(stats(saved()),[challenge?1900:3900,80,10,20])
    for(const id of ['wash','post','wish']) {
      arrive(servicesAt[id])
      assert.ok(!checkActivity(get(),id))
    }
  }
})

test('Six separate profiles restore their last stop without replaying purchases',async()=>{
  store.setState({archives:[]})
  const stops=['diner','supermarket','store','bank','classroom','station']
  for (const [i,place] of stops.entries()) {
    get().newRun(i%2===0,i ? {name:'slot'+(i-1)} : undefined)
    arrive(place)
    if (foodShops[place]) await perform(get(),'food:'+foodShops[place][0])
  }
  assert.equal(saved().archives.length,5)
  for (let i=4;i>=0;i--) {
    assert.equal(get().resumeRun(i,{name:'slot'+(i+1)}).name,'slot'+i)
    assert.equal(saved().run.place,stops[i])
    assert.equal(saved().bank.transactions.length,Number(i<3))
    assert.equal(saved().run.challenge,i%2===0)
  }
})
