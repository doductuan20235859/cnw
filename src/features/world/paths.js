import { clothes } from '../../../shared/features/journey/fashion.js'
import { compilePath } from './walkTrack.js'
import { district, places, stands, servicesAt, vendorFor } from '../../../shared/features/journey/district.js'
import { foods, canConsume } from '../../../shared/features/job/lotusRules.js'
export { places, stands, travelPath } from '../../../shared/features/journey/district.js'
import { roads, navigation } from './navigation.js'
import { busy, service } from '../../../shared/features/journey/rules.js'
import { restAtHome } from '../../../shared/features/home/homeRules.js'
import { relax } from '../../../shared/features/stress/stressRules.js'

export const currentPlace = run => Object.hasOwn(places, run.place) ? run.place : 'room'

const parkLoop = roads.park.slice(1)
const bench = [[50,79],[48,73],[36,70],[26,64],[20,56],[20,49],[22,43],[28,38],[28,34]]
const bed = [stands.room,[31,73]]
const kitchen = [stands.room,[74,57]]
const devices = { radio:[56,67], console:[68,67], tv:[62,66], smalltv:[62,66], fish:[77,69], gaming:[43,70] }

export function activityPath(id, home, place) {
  if (place && !['room','alley','park'].includes(place)) {
    const scene=district[place]
    if (id.startsWith('outfit:') && place==='boutique') return {
      points:scene.checkout,pose:'reach',facing:'back',hold:850,
      after:{points:scene.mirror,pose:'look',facing:'right'},
    }
    return {points:[stands[place],...scene.approach],pose:scene.pose,facing:scene.facing,
      hold:scene.meal?650:1600,after:id.startsWith('food:') ? scene.meal : undefined}
  }
  if (id === 'walk') return { points: parkLoop, duration: 5450, pose:'sit', finish:bench, hold:1200 }
  if (id === 'greet') return { points:[stands.alley,[47,69]], pose:'wave', hold:1450 }
  if (id==='read' && home.equipped.desk) return {
    points:[stands.room,[43,69]], seat:[43,62], facing:'back', pose:'study',hold:3000,
  }
  if (id==='meal' || id==='read') return {
    points:[stands.room,[56,71]], seat:[56,76], pose:id==='read'?'study':'eat',hold:2800,
  }
  if (id === 'cook') return { points:kitchen, pose:'cook', hold:1600 }
  if (id === 'call') return { points:[stands.room,[62,68]], pose:'phone', hold:2100 }
  if (devices[id]) return { points:[stands.room,devices[id]], pose:['tv','smalltv','fish'].includes(id)?'look':'play', facing:id==='fish'?'right':['tv','smalltv'].includes(id)?'back':'front', hold:1600 }
  const onBed = !!home.equipped.bed
  return { points:onBed ? bed : null, pose:onBed ? 'sleep' : 'sit',
    at:onBed ? [16, ['futon','quilt'].includes(home.equipped.bed) ? 84 : 80] : stands.room, hold:1750 }
}

export function checkActivity(s, id, now = Date.now()) {
  if (busy(s)) return 'Hãy hoàn thành việc đang làm.'
  if (id.startsWith('outfit:')) {
    const key=id.slice(7)
    if (s.run.place!=='boutique') return 'Hãy tới tiệm thời trang.'
    if (!Object.hasOwn(clothes,key) || !clothes[key].price) return 'Không có trang phục này.'
    if (s.run.wardrobe?.owned.includes(key)) return 'Trang phục đã có trong tủ.'
    if (s.farm.money<clothes[key].price) return 'Thiếu tiền'
    return
  }
  if (id.startsWith('food:')) {
    const index=Number(id.slice(5)), food=foods[index]
    if (!food || !Number.isInteger(index)) return 'Món không có trong thực đơn.'
    if (vendorFor(s.run.place,index)!==s.run.place) return 'Bạn chưa đến quầy bán món này.'
    if (s.farm.money<food.price) return 'Thiếu tiền'
    if (!canConsume(food,s.farm.health,s.stress)) return 'Đã hồi đủ'
    return
  }
  const required = servicesAt[id] || 'room'
  if (currentPlace(s.run) !== required) return 'Hãy đến ' + places[required] + ' trước.'
  if (id === 'rest') return restAtHome(s.home, s.farm, now, s.stress).error
  if (id === 'greet' || id === 'emergency' || id === 'recover') return
  if (id === 'call' || Object.hasOwn(devices,id)) {
    if (!relax(s,id,now)) return 'Chưa thể thư giãn. Kiểm tra thiết bị, Stress và thời gian chờ.'
    return
  }
  return service(s,id,now,true).error
}

export async function perform(s, id) {
  const error = checkActivity(s,id)
  if (error) return { error }
  if (id.startsWith('outfit:')) {
    const key=id.slice(7)
    if (!await s.fashion('buy',s.run.seq,key)) return null
    return {text:'Đã mua và mặc '+clothes[key].name}
  }
  if (id.startsWith('food:')) return s.buyLotusFood(Number(id.slice(5)))
  if (id === 'rest') return s.restAtHome()
  if (id === 'call' || Object.hasOwn(devices,id)) return s.relaxAtHome(id)
  if (id === 'emergency' || id === 'recover') {
    if (!await s.emergencyRest(id === 'recover')) return { error: 'Kiểm tra điều kiện nghỉ khẩn cấp.' }
    return { text:id === 'recover' ? 'Đã hồi sức' : 'Đang nghỉ khẩn cấp · Hoàn tất sau 30 giây trong Phòng trọ.' }
  }
  const accepted = await s.journey('service', s.run.seq, { id })
  if (accepted === null) return null
  if (id === 'greet') return { text: s.farm.health < 20 ? 'Hàng xóm · Có vẻ mệt rồi, về nhà nghỉ nhé!' :
    'Hàng xóm · Chào bạn! Qua cuối ngõ là công viên đấy.' }
  return {}
}

export function changes(before, after) {
  const values = [[' HP', after.farm.health-before.farm.health], [' Stress', after.stress-before.stress],
    [' ¥', after.farm.money-before.farm.money], [' lượt', (after.run.week-before.run.week)*20+after.run.left-before.run.left]]
  return values.filter(([,n])=>n).map(([unit,n])=>(n>0?'+':'−')+Math.abs(n)+unit).join(' · ')
}

export function interpolate(points, progress) {
  return compilePath(points).sample(progress)
}

export function planActivity(id,place,home,origin) {
  const path = activityPath(id,home,place)
  const grid = navigation(place,home)
  const approach = grid.through(origin, (id==='walk' || !['room','alley','park'].includes(place)) ? path.points : [path.points?.at(-1) || stands[place]])
  if (!approach) return null
  const finish = path.finish && grid.through(approach.at(-1),path.finish)
  if (path.finish && !finish) return null
  const at = finish?.at(-1) || approach.at(-1)
  const eat = id==='cook' ? grid.route(at,[56,71]) : null
  const after = path.after && grid.through(at,path.after.points)
  if (path.after && !after) return null
  const back = grid.route(after?.at(-1) || eat?.at(-1) || at,stands[place])
  if (!back || (id==='cook' && !eat)) return null
  return { path, approach, finish, at, eat, after, back }
}
