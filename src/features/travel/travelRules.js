import { TP, destinations, getActivity, getGift, pickEvent, progress, shopGift } from './destinations.js'
import { awardBadges, finishActivity } from './rewards.js'

export const initialTravel = {
  active: null, summary: null, history: [], progress: {}, gifts: [], foods: [], album: [], achievements: [],
  spent: 0, found: 0, photos: 0,
}

export function estimate(place, plan) {
  const selected = place.activities.filter(a => plan.includes(a.id))
  return {
    tp: selected.reduce((sum, a) => sum + a.tp, 0),
    total: selected.reduce((sum, a) => sum + a.price, place.fare),
  }
}

export function cost(trip, action) {
  return action.kind === 'shop' && trip.event === 'sale' ? action.price * 0.8 : action.price
}
export function blocked(travel, balance, action) {
  const trip = travel.active
  if (trip.used.includes(action.id)) return 'Đã tham gia'
  if (action.kind === 'shop' && travel.gifts.includes(shopGift(destinations[trip.place]).id)) return 'Đã sở hữu'
  if (trip.tp < action.tp) return 'Thiếu TP'
  if (balance < cost(trip, action)) return 'Thiếu tiền'
  return ''
}

function pay(travel, farm, amount, description) {
  return { travel: { ...travel, spent: travel.spent + amount }, farm: { ...farm, money: farm.money - amount }, description }
}

export function travelCommand({ travel, farm, home }, cmd, now = Date.now(), random = Math.random) {
  const trip = travel.active
  if (cmd.type === 'favorite') {
    const album = travel.album.map(photo => photo.id === cmd.id ? { ...photo, favorite: !photo.favorite } : photo)
    return { travel: { ...travel, album } }
  }
  if (cmd.type === 'display') {
    const slot = travel.album.some(photo => photo.id === cmd.id) ? 'wall'
      : travel.gifts.includes(cmd.id) && getGift(cmd.id)?.slot
    if (!slot) return
    const equipped = { ...home.equipped }
    const key = 'travel-' + slot
    if (equipped[key] === cmd.id) delete equipped[key]
    else equipped[key] = cmd.id
    return { home: { ...home, equipped } }
  }
  if (cmd.type === 'postcard' && cmd.trip === travel.summary && cmd.trip && !travel.history[0].sent) {
    const [last, ...rest] = travel.history
    return { travel: { ...travel, history: [{ ...last, sent: now }, ...rest] } }
  }
  if (cmd.type === 'depart') {
    const p = destinations[cmd.place]
    if (!p?.activities || trip || travel.summary || farm.money < p.fare || !Array.isArray(cmd.plan)) return
    if (cmd.plan.some(id => !getActivity(p, id)) || estimate(p, cmd.plan).tp > TP) return
    const event = pickEvent(p, travel.gifts, random)
    const active = {
      id: travel.history.length + 1, place: p.id, fare: p.fare, plan: [...new Set(cmd.plan)],
      started: now, arriving: true, tp: TP, fees: 0, current: null, used: [], completed: [],
      gifts: [], quests: [], badges: [], photos: [], stamp: false, event,
      weather: event && event !== 'sale' ? event : p.light,
    }
    const old = progress(travel, p)
    const visits = { ...travel.progress, [p.id]: { ...old, visits: old.visits + 1 } }
    return pay({ ...travel, active, progress: visits }, farm, p.fare, 'Vé đến ' + p.name)
  }
  if (cmd.type === 'close' && travel.summary === cmd.trip) return { travel: { ...travel, summary: null } }
  if (!trip || cmd.trip !== trip.id) return
  const p = destinations[trip.place]
  if (trip.arriving) {
    if (cmd.type === 'arrive') return { travel: { ...travel, active: { ...trip, arriving: false } } }
    return
  }
  if (cmd.type === 'end' && !trip.current) return { travel: endTrip(travel, now) }
  if (trip.current && cmd.action === trip.current && cmd.type === 'finish') {
    const change = finishActivity(travel, farm, cmd.result, now)
    if (change && !trip.tp) change.travel = endTrip(change.travel, now)
    return change
  }
  if (cmd.type === 'start' && !trip.current) {
    const action = getActivity(p, cmd.action)
    if (!action || blocked(travel, farm.money, action)) return
    const price = cost(trip, action)
    const active = { ...trip, current: action.id, tp: trip.tp - action.tp, fees: trip.fees + price,
      ...(action.kind==='special' ? {seed:Math.floor(random()*2147483647)} : {}),
      used: [...trip.used, action.id], feedback: null }
    return pay({ ...travel, active }, farm, price, p.name + ' · ' + action.name)
  }
  if (trip.current && cmd.action === trip.current && cmd.type === 'abandon') {
    const updated = { ...travel, active: { ...trip, current: null, feedback: 'Đã dừng hoạt động. TP và phí đã dùng được giữ nguyên.' } }
    return { travel: trip.tp === 0 ? endTrip(updated, now) : updated }
  }
}

function endTrip(travel, now) {
  const summary = { ...travel.active, badges: [...travel.active.badges], ended: now }
  const updated = { ...travel, active: null, summary: summary.id, history: [summary, ...travel.history] }
  awardBadges(updated, summary)
  return updated
}
