import { available, destinations, getActivity, levels, percent, progress, shopGift, stamps } from './destinations.js'
import { stars, findStars, frameAt, panScore, ratePhoto } from './games.js'

export const awards = [
  ['Chuyến đi đầu tiên', 'Kết thúc chuyến đầu tiên', t => t.history.length > 0],
  ['Khách du lịch', 'Nhận tem ở 3 nơi', t => stamps(t).length >= 3],
  ['Nhiếp ảnh gia', 'Giữ 10 ảnh 3 sao', t => t.album.filter(p => p.stars === 3).length >= 10],
  ['Thám tử tài năng', 'Tìm 50 vật ẩn', t => t.found >= 50],
  ['Đầu bếp Osaka', 'Làm Takoyaki đạt 90 điểm', t => t.progress.osaka?.scores.cook >= 90],
  ['Người yêu văn hóa Nhật', 'Qua thử thách cổng đền, Karuta và phố ẩm thực',
    t => t.progress.kyoto?.scores.gate && t.progress.kyoto?.scores.karuta && t.progress.osaka?.scores.street],
  ['Hành trình hoàn hảo', 'Khám phá trọn tất cả các tuyến đã mở', t => available.every(p => percent(t, p) === 100)],
]

export function awardBadges(travel, trip) {
  for (const [name,,test] of awards) {
    if (!travel.achievements.includes(name) && test(travel)) {
      travel.achievements = [...travel.achievements, name]
      trip.badges.push(name)
    }
  }
}

export function finishActivity(previous, farm, result, now) {
  if (!result) return
  // Only the current trip and this destination change. Past trips and pictures stay immutable.
  const trip = structuredClone(previous.active)
  const place = destinations[trip.place]
  const a = getActivity(place, trip.current)
  const local = structuredClone(progress(previous, place))
  const travel = { ...previous, active: trip, progress: { ...previous.progress, [place.id]: local } }
  let success = true
  let health = farm.health
  let note = ''
  function record(key, value) { local.scores[key] = Math.max(value, local.scores[key] || 0) }
  function collect(id) {
    if (!travel.gifts.includes(id)) {
      travel.gifts = [...travel.gifts, id]
      trip.gifts.push(id)
    }
  }
  function taste(name) {
    if (!travel.foods.some(food => food.name === name)) travel.foods = [...travel.foods, { name, place: place.id }]
  }
  switch (a.kind) {
    case 'find': {
      const { found, total, hints, misses } = result
      if (!levels.some(l => l.count === total) || ![found,hints,misses].every(n => Number.isInteger(n) && n >= 0)
        || found > total || hints > 2) return
      const rating = findStars(found, total, hints, misses)
      note = found + '/' + total + ' vật · ' + rating + ' sao'
      success = rating > 0
      travel.found += found
      record('find', found)
      if (place.id === 'kyoto' && found >= 8) collect('fan')
      break
    }
    case 'photo': {
      const { shots, pick } = result
      if (!Array.isArray(shots) || shots.length > 3 || !Number.isInteger(pick) || !shots[pick]) return
      const weather = trip.weather
      const photos = []
      for (const s of shots) {
        if (!s?.frame || ![s.frame.x,s.frame.y,s.frame.width,s.phase,s.time].every(Number.isFinite) || s.frame.width <= 0) return
        const frame = frameAt(s.frame.x, s.frame.y, 60 / s.frame.width)
        photos.push({ id: [place.id, a.id, weather].join('-'), place: place.id, name: a.name, scene: place.scene,
          season: place.season, weather, time: s.time, frame, ...ratePhoto(a.target, frame, s.phase) })
      }
      trip.photos.push(...photos)
      travel.photos += shots.length
      const selected = photos[pick]
      const old = travel.album.find(s => s.id === selected.id)
      note = selected.score + ' điểm · ' + selected.stars + ' sao'
      if (!old || old.score < selected.score) {
        travel.album = [{ ...selected, favorite: old?.favorite ?? false }, ...travel.album.filter(s => s !== old)]
        note += ' · Đã lưu ảnh'
      } else note += ' · Giữ ảnh cũ có điểm cao hơn hoặc bằng'
      success = selected.stars > 0
      record(a.id, selected.stars)
      if (a.id==='view') record('gold',selected.stars)
      if (a.id === 'peak' && selected.stars >= 2) collect('card')
      break
    }
    case 'special': {
      if (!Number.isInteger(result.score) || result.score<0 || result.score>100) return
      trip.stars = stars(result.score)
      record('special',result.score)
      note = result.score+' điểm · '+trip.stars+' sao'
      if (trip.stars===3 && !local.sticker) {
        local.sticker = place.sticker
        note += ' · Nhãn mới '+place.sticker
      }
      break
    }
    case 'cook': {
      if (!Array.isArray(result.cakes) || result.cakes.length !== 6 ||
        !result.cakes.every(c => [0,10,50,80,100].includes(c?.score))) return
      const score = panScore(result.cakes)
      record(a.id, score)
      success = score >= 50
      note = 'Takoyaki · ' + score + ' điểm'
      if (success) { taste('Takoyaki'); health += 3 }
      if (score >= 85) taste('Takoyaki hoàn hảo')
      break
    }
    case 'quiz':
      if (!result.solved) return
      record(a.id, 1)
      record('quiz', 1)
      if (place.id === 'kyoto') collect('charm')
      if (a.id === 'street') taste('Kushikatsu')
      break
    case 'meal':
      if (!result.solved) return
      taste(a.name)
      health += 5
      break
    case 'shop':
      if (result.gift !== shopGift(place).id) return
      collect(result.gift)
      break
    default: return
  }
  const stampEarned = success && !local.first && a.kind !== 'shop'
  if (success) {
    trip.completed.push(a.id)
    if (stampEarned) { local.first = now; trip.stamp = true }
  }
  record('gift', Number(place.id === 'kyoto' ? travel.gifts.some(id => ['daruma','fan','charm'].includes(id)) : travel.gifts.includes(shopGift(place).id)))
  record('foods', travel.foods.filter(f => f.place === place.id && f.name !== 'Takoyaki hoàn hảo').length)
  for (const q of place.quests) {
    if (!local.done.includes(q.id) && local.scores[q.id] >= q.target) {
      local.done.push(q.id)
      trip.quests.push(q.id)
    }
  }
  if (local.done.length === place.quests.length && !travel.gifts.includes(place.special)) {
    collect(place.special)
    trip.badges.push(place.title)
    travel.achievements = [...travel.achievements, place.title]
  }
  awardBadges(travel, trip)
  trip.feedback = [note || a.name, success ? 'Hoàn thành' : 'Chưa đạt', stampEarned && 'Tem mới · '+place.name].filter(Boolean).join(' · ')
  trip.current = null
  trip.results = [...(trip.results ?? []), { id: a.id, note: trip.feedback }]
  return { travel, farm: { ...farm, health: Math.min(health, 100) } }
}
