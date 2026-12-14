import assert from 'node:assert/strict'
import test from 'node:test'
import { furniture, initialHome } from '../../../shared/features/home/homeRules.js'
import { navigation, interactionPoint, lengthOf } from './navigation.js'
import { planActivity, stands, travelPath } from './paths.js'

const full = {equipped:{...Object.fromEntries(furniture.map(i=>[i.slot,i.id])),cooling:'fan'}}
function valid(grid,points) {
  assert.ok(points?.length)
  for (let i=1;i<points.length;i++) {
    assert.ok(grid.clear(points[i-1],points[i]),JSON.stringify(points))
  }
}

test('A* detours around furniture, and removing furniture reopens the aisle',()=>{
  const a=[93,63], b=[9,54]
  const empty=navigation('room',initialHome)
  const furnished=navigation('room',full)
  assert.deepEqual(empty.route(a,b),[a,b])
  assert.equal(furnished.clear(a,b),false)
  const path=furnished.route(a,b)
  assert.ok(lengthOf(path)>lengthOf([a,b]))
  valid(furnished,path)
  assert.deepEqual(navigation('room',{equipped:{}}).route(a,b),[a,b])
  assert.equal(furnished.route(a,[6,14]),null)
})

test('Every interaction is reachable in a full room including from a moving position',()=>{
  const grid=navigation('room',full)
  for (const item of [...furniture,{id:'mirror'},{id:'wardrobe'},{id:'dining'}]) {
    const target=interactionPoint(item)
    if (!target) continue
    const path=grid.route([59.24,68.5],target)
    valid(grid,path)
    valid(grid,grid.route(path.at(-1),stands.room))
  }
})

test('Dining and study seats are entered from a reachable point beside the table',()=>{
  for (const room of [initialHome,full]) {
    for (const id of ['read','meal']) {
      const desk=id==='read' && room.equipped.desk
      const {path,approach,back}=planActivity(id,'room',room,stands.room)
      assert.deepEqual(approach.at(-1),desk?[43,69]:[56,71])
      assert.deepEqual(path.seat,desk?[43,62]:[56,76])
      assert.equal(path.pose,id==='meal'?'eat':'study')
      assert.deepEqual(back[0],approach.at(-1))
      valid(navigation('room',room),approach)
      valid(navigation('room',room),back)
    }
  }
})

test('All activities return to a walkable stand, cooking includes a second stop for dinner',()=>{
  for (const id of ['rest','sleep','call','cook','radio','gaming','tv','fish','console','emergency','recover','greet','walk']) {
    const place=id==='walk'?'park':id==='greet'?'alley':'room'
    const grid=navigation(place,full)
    const plan=planActivity(id,place,full,stands[place])
    assert.ok(plan,id)
    assert.equal(!!plan.eat,id==='cook')
    for (const route of [plan.approach,plan.finish,plan.eat,plan.back].filter(Boolean)) valid(grid,route)
    assert.deepEqual(plan.back.at(-1),stands[place])
  }
})

test('The park lawn and houses cannot be crossed on shortcuts',()=>{
  const park=navigation('park',full), alley=navigation('alley',full)
  assert.equal(park.clear([20,49],[75,50]),false)
  valid(park,park.route([20,49],[75,50]))
  assert.equal(alley.clear([46,33],[40,100]),false)
  valid(alley,alley.route([46,33],[40,100]))
  for(const from of Object.keys(stands)) for(const to of Object.keys(stands)) {
    for(const step of travelPath(from,to)) {
      const grid=navigation(step.place,full)
      valid(grid,grid.through(step.points[0],step.points.slice(1)))
    }
  }
})

test('Map taps keep floor coordinates and snap blocked spots to the closest path',()=>{
  const room=navigation('room',full)
  assert.deepEqual(room.walkTarget([43.2,71.4]),[43.2,71.4])
  const wall=room.walkTarget([45,8])
  assert.ok(wall[1]>=51)
  valid(room,room.route(stands.room,wall))
  assert.equal(room.walkTarget([-1,50]),null)
  assert.equal(room.walkTarget([NaN,50]),null)
  for (const place in stands) {
    const grid=navigation(place,full)
    let from=stands[place]
    for (const tap of [[5,5],[95,5],[85,90],[10,90],[50,50]]) {
      const target=grid.walkTarget(tap)
      assert.ok(grid.clear(target,target),place)
      const path=grid.route(from,target)
      valid(grid,path)
      assert.deepEqual(path.at(-1),target)
      from=target
    }
  }
})
