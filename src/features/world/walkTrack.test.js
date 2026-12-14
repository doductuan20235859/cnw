import test from 'node:test'
import assert from 'node:assert/strict'
import { compilePath, easedDistance, walkTrack } from './walkTrack.js'
import { playFrames, visibleDelay } from './motionClock.js'
import { navigation } from './navigation.js'
import { initialHome } from '../../../shared/features/home/homeRules.js'

test('Walking ramps up and brakes at the exact goal at either frame rate',()=>{
  const points=[[4,75],[55,75],[55,95]]
  const track=walkTrack(points,{place:'room',duration:1600})
  assert.deepEqual(track.sample(0).at,points[0])
  assert.deepEqual(track.sample(1).at,points.at(-1))
  assert.ok(easedDistance(.05,.1)<.05)
  assert.ok(easedDistance(.95,.1)>.95)
  assert.equal(easedDistance(.5,.1),.5)
  for(let i=1;i<=48;i++) assert.ok(track.sample(i/48).beat>=track.sample((i-1)/48).beat)
})

test('Round open corners but never cut through a blocked corner',()=>{
  const bend=[[0,0],[10,0],[10,15]]
  const curve=compilePath(bend,()=>true)
  const sharp=compilePath(bend,()=>false)
  const mid=curve.sample(.5).at
  assert.ok(mid[0]<10 && mid[1]>0)
  assert.deepEqual(sharp.sample(.5).at,[10,0])
  assert.ok(curve.length<sharp.length)
  const grid=navigation('park',initialHome)
  const walk=walkTrack(grid.route([20,49],[75,50]),{place:'park',duration:2600,clear:grid.clear})
  for(let i=0;i<=300;i++) {
    const at=walk.sample(i/300).at
    assert.ok(grid.clear(at,at))
  }
})

test('Short travel scenes cap leg cadence without changing travel time',()=>{
  const track=walkTrack([[0,60],[100,60]],{place:'street',duration:410,run:true})
  let prev=0
  for (let ms=0;ms<410;ms+=1000/30) {
    const {beat}=track.sample(ms/410)
    assert.ok(beat-prev<=1)
    prev=beat
  }
  assert.deepEqual(track.sample(1).at,[100,60])
})

// Simulate a display with a known refresh rate and a tab hidden for 10 seconds.
function clock(t) {
  const doc=new EventTarget()
  let now=0, key=0
  const frames=new Map()
  const globals={document:doc,requestAnimationFrame:fn=>{frames.set(++key,fn);return key},
    cancelAnimationFrame:id=>frames.delete(id)}
  t.mock.method(performance,'now',()=>now)
  for (const [name,value] of Object.entries(globals)) {
    const original=Object.getOwnPropertyDescriptor(globalThis,name)
    t.after(()=>{if (original) Object.defineProperty(globalThis,name,original);else delete globalThis[name]})
    Object.defineProperty(globalThis,name,{value,configurable:true})
  }
  return {
    advance(ms) {
      now+=ms
      const batch=[...frames.values()]
      frames.clear()
      batch.forEach(fn=>fn(now))
    },
    hide(hidden) {
      doc.hidden=hidden
      doc.dispatchEvent(new Event('visibilitychange'))
    },
    count:()=>frames.size,
  }
}

for (const hz of [60,144]) for (const fps of [30,60]) {
  test(fps+' FPS on '+hz+' Hz preserves progress and resumes without jumping',t=>{
    const c=clock(t), samples=[]
    let finished=0
    playFrames(2000,fps,p=>samples.push(p),()=>finished++)
    for(let i=0;i<hz;i++) c.advance(1000/hz)
    assert.equal(samples.length,fps)
    c.hide(true)
    assert.equal(c.count(),0)
    c.advance(10000)
    c.hide(false)
    c.advance(1000/hz)
    assert.ok(samples.at(-1)<.52)
    for(let i=0;i<hz;i++) c.advance(1000/hz)
    assert.equal(finished,1)
    assert.equal(samples.at(-1),1)
    assert.ok(Math.abs(samples.length-2*fps)<=1)
    assert.equal(c.count(),0)
  })
}

test('Stopping a walk or a pose during a hidden tab leaves no pending completion',t=>{
  const c=clock(t)
  const fail=()=>assert.fail('cancelled action ran')
  const stop=playFrames(500,60,fail,fail)
  const cancel=visibleDelay(300,fail)
  c.hide(true)
  stop()
  cancel()
  c.hide(false)
  c.advance(1000)
  assert.equal(c.count(),0)
})
