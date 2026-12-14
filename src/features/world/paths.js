import { busy, service } from '../journey/rules.js'
import { restAtHome } from '../home/homeRules.js'
import { relax } from '../stress/stressRules.js'

export const places = { room: 'Phòng trọ', alley: 'Ngõ dân cư', park: 'Công viên' }
export const currentPlace = run => Object.hasOwn(places, run.place) ? run.place : 'room'

// Foot positions in percent of the native map, independent of zoom and viewport.
export const stands = { room: [43, 71], alley: [48, 62], park: [50, 79] }
const doors = {
  room: [[43, 71], [42, 87], [42, 100]],
  alley: [[46, 33], [46, 38], [48, 42], [48, 62], [47, 69], [41, 77], [40, 82], [40, 100]],
  park: [[50, 99], [50, 79]],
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

const parkLoop = [[50,79],[48,73],[36,70],[26,64],[20,56],[20,49],[22,43],[31,37],
  [34,30],[42,27],[51,28],[59,33],[67,36],[73,42],[75,50],[73,58],[70,63],[62,68],[53,72],[50,79]]
const bench = [[50,79],[48,73],[36,70],[26,64],[20,56],[20,49],[22,43],[27,39],[29,36]]
const bed = [[43,71],[38,70],[31,69],[26,70]]
const kitchen = [[43,71],[61,69],[73,67],[75,59]]
const devices = { radio:[56,67], console:[68,67], tv:[62,66], smalltv:[62,66], fish:[77,69], gaming:[43,70] }

export function activityPath(id, home) {
  if (id === 'walk') return { points: parkLoop, duration: 4100, pose:'sit', finish:bench, hold:1200 }
  if (id === 'greet') return { pose:'wave', hold:1200 }
  if (id === 'cook') return { points:kitchen, pose:'cook', duration:980, hold:1600 }
  if (id === 'call') return { pose:'phone', hold:2100 }
  if (devices[id]) return { points:[stands.room,devices[id]], duration:680, pose:'play', hold:1600 }
  const onBed = !!home.equipped.bed
  return { points:onBed ? bed : null, duration:880, pose:onBed ? 'sleep' : 'sit',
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
