import { roads, navigation } from './navigation.js'
import { busy, service } from '../journey/rules.js'
import { restAtHome } from '../home/homeRules.js'
import { relax } from '../stress/stressRules.js'

export const places = { room: 'Phòng trọ', alley: 'Ngõ dân cư', park: 'Công viên' }
export const currentPlace = run => Object.hasOwn(places, run.place) ? run.place : 'room'

// Foot positions in percent of the native map, independent of zoom and viewport.
export const stands = { room: [43, 71], alley: [48, 62], park: [50, 79] }
const doors = {
  room: [[43, 71], [42, 87], [42, 100]],
  alley: roads.alley,
  park: roads.park.slice(0,2),
}
const gate = 3

export function travelPath(from, to) {
  if (from === to || !Object.hasOwn(places, from) || !Object.hasOwn(places, to)) return []
  const path = []
  function add(place, points) {
    path.push({ place, points, duration: place === 'alley' ? 1400 : 640 })
  }
  if (from === 'room') add('room', doors.room)
  if (from === 'park') add('park', doors.park.toReversed())
  const forward = from === 'room' || to === 'park'
  const road = forward ? doors.alley : doors.alley.toReversed()
  const mid = forward ? gate : road.length - 1 - gate
  add('alley', road.slice(from === 'alley' ? mid : 0, to === 'alley' ? mid + 1 : undefined))
  if (to === 'room') add('room', doors.room.toReversed())
  if (to === 'park') add('park', doors.park)
  return path
}

const parkLoop = roads.park.slice(1)
const bench = [[50,79],[48,73],[36,70],[26,64],[20,56],[20,49],[22,43],[28,38],[28,34]]
const bed = [stands.room,[31,73]]
const kitchen = [stands.room,[74,57]]
const devices = { radio:[56,67], console:[68,67], tv:[62,66], smalltv:[62,66], fish:[77,69], gaming:[43,70] }

export function activityPath(id, home) {
  if (id === 'walk') return { points: parkLoop, duration: 5450, pose:'sit', finish:bench, hold:1200 }
  if (id === 'greet') return { points:[stands.alley,[47,69]], pose:'wave', hold:1450 }
  if (id === 'cook') return { points:kitchen, pose:'cook', hold:1600 }
  if (id === 'call') return { points:[stands.room,[62,68]], pose:'phone', hold:2100 }
  if (devices[id]) return { points:[stands.room,devices[id]], pose:['tv','smalltv','fish'].includes(id)?'look':'play', facing:id==='fish'?'right':['tv','smalltv'].includes(id)?'back':'front', hold:1600 }
  const onBed = !!home.equipped.bed
  return { points:onBed ? bed : null, pose:onBed ? 'sleep' : 'sit',
    at:onBed ? [16, ['futon','quilt'].includes(home.equipped.bed) ? 84 : 80] : stands.room, hold:1750 }
}

export function checkActivity(s, id, now = Date.now()) {
  if (busy(s)) return 'Hãy hoàn thành việc đang làm.'
  const required = id === 'walk' ? 'park' : id === 'greet' ? 'alley' : 'room'
  if (currentPlace(s.run) !== required) return 'Hãy đến ' + places[required] + ' trước.'
  if (id === 'rest') return restAtHome(s.home, s.farm, now, s.stress).error
  if (id === 'greet' || id === 'emergency' || id === 'recover') return
  if (id === 'call' || Object.hasOwn(devices,id)) {
    if (!relax(s,id,now)) return 'Chưa thể thư giãn. Kiểm tra thiết bị, Stress và thời gian chờ.'
    return
  }
  return service(s,id,now,true).error
}

export function perform(s, id) {
  const error = checkActivity(s,id)
  if (error) return { error }
  if (id === 'rest') return s.restAtHome()
  if (id === 'call' || Object.hasOwn(devices,id)) return s.relaxAtHome(id)
  if (id === 'emergency' || id === 'recover') {
    if (!s.emergencyRest(id === 'recover')) return { error: 'Kiểm tra điều kiện nghỉ khẩn cấp.' }
    return { text:id === 'recover' ? 'Đã hồi sức' : 'Đang nghỉ khẩn cấp · Hoàn tất sau 30 giây trong Phòng trọ.' }
  }
  if (id === 'greet') return { text: s.farm.health < 20 ? 'Hàng xóm · Có vẻ mệt rồi, về nhà nghỉ nhé!' :
    'Hàng xóm · Chào bạn! Qua cuối ngõ là công viên đấy.' }
  s.journey('service', s.run.seq, { id })
  return {}
}

export function changes(before, after) {
  const values = [[' HP', after.farm.health-before.farm.health], [' Stress', after.stress-before.stress],
    [' ¥', after.farm.money-before.farm.money], [' lượt', (after.run.week-before.run.week)*20+after.run.left-before.run.left]]
  return values.filter(([,n])=>n).map(([unit,n])=>(n>0?'+':'−')+Math.abs(n)+unit).join(' · ')
}

// Distance-weighted segments keep the stride steady on bends.
export function interpolate(points, progress) {
  if (points.length===1) return {at:points[0],facing:'front'}
  const lengths = points.slice(1).map(([x,y],i)=>Math.hypot((x-points[i][0])*1.5,y-points[i][1]))
  let left = lengths.reduce((a,b)=>a+b,0)*progress
  for (const [i,length] of lengths.entries()) {
    if (left <= length || i === lengths.length-1) {
      const [x,y] = points[i]
      const dx = points[i+1][0]-x, dy = points[i+1][1]-y
      const t = length ? Math.min(1,left/length) : 1
      const facing = Math.abs(dx)*1.5 > Math.abs(dy) ? (dx>0?'right':'left') : (dy>0?'front':'back')
      return { at:[x+dx*t,y+dy*t], facing }
    }
    left -= length
  }
}

export function planActivity(id,place,home,origin) {
  const path = activityPath(id,home)
  const grid = navigation(place,home)
  const approach = grid.through(origin, id==='walk' ? path.points : [path.points?.at(-1) || stands[place]])
  if (!approach) return null
  const finish = path.finish && grid.through(approach.at(-1),path.finish)
  if (path.finish && !finish) return null
  const at = finish?.at(-1) || approach.at(-1)
  const eat = id==='cook' ? grid.route(at,[44,81]) : null
  const back = grid.route(eat?.at(-1) || at,stands[place])
  if (!back || (id==='cook' && !eat)) return null
  return { path, approach, finish, at, eat, back }
}
