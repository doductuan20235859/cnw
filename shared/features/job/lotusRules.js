import { foodHealth } from '../home/homeRules.js'
import { stressConfig } from '../stress/stressConfig.js'

export const fieldRules = { sweepMs: 1100, basePay: 420, payPerPoint: 4 }

export const roots = [
  { name: 'Củ sen nhỏ', image: 'small.png', rarity: 'Common', chance: 25, factor: 0.6 },
  { name: 'Củ sen thường', image: 'regular.png', rarity: 'Common', chance: 45, factor: 1 },
  { name: 'Củ sen lớn', image: 'large.png', rarity: 'Uncommon', chance: 20, factor: 1.5 },
  { name: 'Củ sen khổng lồ', image: 'giant.png', rarity: 'Rare', chance: 7, factor: 2.5 },
  { name: 'Củ sen vàng', image: 'gold.png', rarity: 'Epic', chance: 2, factor: 5 },
  { name: 'Củ sen huyền thoại', image: 'legendary.png', rarity: 'Legendary', chance: 1, factor: 10 },
]

// Expected payout at normal quality, rounding each possible harvest to whole yen.
export const averageHarvest = pay => roots.reduce((sum, root) =>
  sum + root.chance * Math.round(pay * root.factor), 0) / 100

export const tools = [
  { name: 'Đào bằng tay', price: 0, hp: 8, radius: 5 },
  { name: 'Xẻng cơ bản', price: 5000, hp: 6, radius: 7 },
  { name: 'Xẻng cao cấp', price: 20000, hp: 4, radius: 10 },
  { name: 'Dụng cụ chuyên dụng', price: 50000, hp: 3, radius: 14 },
  { name: 'Thiết bị đào hiện đại', price: 150000, hp: 2, radius: 20 },
]

export const qualities = [
  { id: 'broken', name: 'Bị gãy', factor: 0.4, width: 20 },
  { id: 'normal', name: 'Bình thường', factor: 1, width: 15 },
  { id: 'intact', name: 'Nguyên vẹn', factor: 1.3, width: 10 },
  { id: 'perfect', name: 'Hoàn hảo', factor: 1.5 },
]

export const foods = [
  { name: 'Bánh trái cây', image: 'fruit.png', price: 300, health: 8, stressRecovery: stressConfig.food.sweet },
  { name: 'Mì ramen', image: 'ramen.png', price: 650, health: 20, stressRecovery: stressConfig.food.ramen },
  { name: 'Sushi', image: 'sushi.png', price: 1000, health: 35 },
  { name: 'Bánh quy', image: 'cookies.png', price: 100, health: 2, stressRecovery: stressConfig.food.sweet },
  { name: 'Trứng ốp la', image: 'egg.png', price: 180, health: 4 },
  { name: 'Bánh flan', image: 'pudding.png', price: 240, health: 6, stressRecovery: stressConfig.food.sweet },
  { name: 'Bánh mì kẹp', image: 'sandwich.png', price: 390, health: 11 },
  { name: 'Há cảo', image: 'dumplings.png', price: 500, health: 15 },
  { name: 'Cơm cà ri', image: 'curry.png', price: 800, health: 26 },
  { name: 'Cá hồi nướng', image: 'salmon.png', price: 1200, health: 44 },
  { name: 'Bò bít tết', image: 'steak.png', price: 1500, health: 58, stressRecovery: stressConfig.food.special },
  { name: 'Gà quay', image: 'chicken.png', price: 2000, health: 80, stressRecovery: stressConfig.food.special },
  { name: 'Trà xanh', image: 'tea.svg', price: 150, health: 3, stressRecovery: stressConfig.food.drink },
  { name: 'Cà phê', image: 'coffee.svg', price: 210, health: 5, stressRecovery: stressConfig.food.drink },
  { name: 'Cơm hộp bento', image: 'bento.svg', price: 900, health: 30, stressRecovery: stressConfig.food.bento },
]

export const initialFarm = {
  health: 80, money: 4500, equipped: 0, owned: [0],
  collection: {}, perfect: 0, broken: 0, earnings: 0, last: null,
}

export const basePay = (points) => fieldRules.basePay + points * fieldRules.payPerPoint
export const yen = (amount) => amount.toLocaleString('vi-VN') + ' ¥'

export function qualityAt(force, tool) {
  const distance = Math.abs(50 - force)
  if (distance <= tool.radius) return qualities[3]
  const standard = qualities[0].width + qualities[1].width + qualities[2].width
  const scale = (50 - tool.radius) / standard
  if (distance <= tool.radius + Math.round(qualities[2].width * scale)) return qualities[2]
  if (distance <= 50 - Math.round(qualities[0].width * scale)) return qualities[1]
  return qualities[0]
}

export function harvest(farm, force, points, random = Math.random, effects = { pay: 1, extraHp: 0 }) {
  const tool = tools[farm.equipped]
  const hp = tool.hp + effects.extraHp
  if (effects.locked || !effects.pay || farm.health < hp
    || !Number.isInteger(force) || force < 0 || force > 100) return farm

  let draw = random() * 100
  const type = roots.findIndex((root) => { draw -= root.chance; return draw < 0 })
  const quality = qualityAt(force, tool)
  const base = basePay(points)
  const reward = Math.round(base * roots[type].factor * quality.factor * effects.pay)
  const previous = farm.collection[type] ?? { count: 0, best: 0 }
  const last = { type, quality: quality.id, force, base, reward, hp, stressMultiplier: effects.pay }
  return {
    ...farm, health: farm.health - hp, money: farm.money + reward, earnings: farm.earnings + reward,
    perfect: farm.perfect + Number(quality.id === 'perfect'), broken: farm.broken + Number(quality.id === 'broken'),
    collection: { ...farm.collection, [type]: { count: previous.count + 1, best: Math.max(previous.best, reward) } },
    last,
  }
}

export function equip(farm, id) {
  const tool = tools[id]
  if (!Number.isInteger(id) || !tool || farm.equipped === id) return farm
  if (farm.owned.includes(id)) return { ...farm, equipped: id }
  if (farm.money < tool.price) return farm
  return { ...farm, equipped: id, owned: [...farm.owned, id], money: farm.money - tool.price }
}

export const canConsume = (food, health, stress) => health < 100 || (stress > 0 && !!food.stressRecovery)

export function buyFood(farm, id, home, stress = 0) {
  const food = foods[id]
  if (!Number.isInteger(id) || !food || farm.money < food.price || !canConsume(food, farm.health, stress)) return farm
  return { ...farm, money: farm.money - food.price, health: Math.min(100, farm.health + foodHealth(food.health, home)) }
}
