import { stressConfig } from '../stress/stressConfig.js'

export const categories = {
  sleep: 'Giường và đệm', study: 'Học tập', appliances: 'Thiết bị gia dụng',
  entertainment: 'Giải trí', decor: 'Trang trí',
}

const items = [
  { id: 'futon', name: 'Đệm ngủ cũ', price: 0, category: 'sleep', slot: 'bed', hp: 10 },
  { id: 'quilt', name: 'Đệm ngủ cao cấp', price: 3000, category: 'sleep', slot: 'bed', hp: 15 },
  { id: 'single', name: 'Giường đơn', price: 15000, category: 'sleep', slot: 'bed', hp: 25 },
  { id: 'double', name: 'Giường đôi', price: 35000, category: 'sleep', slot: 'bed', hp: 40 },
  { id: 'premium', name: 'Giường cao cấp', price: 80000, category: 'sleep', slot: 'bed', hp: 60 },
  { id: 'folding', name: 'Bàn gấp', price: 2000, category: 'study', slot: 'desk', description: 'Mở góc học tập và xem tiến độ Kana.' },
  { id: 'desk', name: 'Bàn học', price: 8000, category: 'study', description: 'Vào học tiếng Nhật tại phòng.' },
  { id: 'chair', name: 'Ghế làm việc', price: 12000, category: 'study', description: 'Thêm chỗ ngồi ở góc học tập.' },
  { id: 'lamp', name: 'Đèn bàn', price: 3000, category: 'study', description: 'Bật hoặc tắt đèn góc học tập.' },
  { id: 'shelf', name: 'Giá sách', price: 10000, category: 'study', description: 'Xem số chữ và bài đã học.' },
  { id: 'computer', name: 'Máy tính', price: 80000, category: 'study', description: 'Học tiếng Nhật hoặc xem phong cảnh.' },
  { id: 'fan', name: 'Quạt điện', price: 5000, category: 'appliances', slot: 'cooling', hp: 2 },
  { id: 'ac', name: 'Điều hòa', price: 40000, category: 'appliances', slot: 'cooling', hp: 10 },
  { id: 'fridge', name: 'Tủ lạnh', price: 20000, category: 'appliances', description: 'Tăng 10% sức khỏe từ đồ ăn, làm tròn đến điểm gần nhất.' },
  { id: 'microwave', name: 'Lò vi sóng', price: 12000, category: 'appliances', description: 'Trang trí bếp. Chưa có chức năng nấu ăn.' },
  { id: 'rice', name: 'Nồi cơm điện', price: 8000, category: 'appliances', description: 'Trang trí bếp. Chưa có chức năng nấu ăn.' },
  { id: 'washer', name: 'Máy giặt', price: 35000, category: 'appliances', description: 'Trang trí khu giặt đồ.' },
  { id: 'radio', name: 'Radio', price: 3000, category: 'entertainment', description: 'Trang trí góc giải trí.' },
  { id: 'smalltv', name: 'Tivi nhỏ', price: 15000, category: 'entertainment', slot: 'tv', description: 'Xem phong cảnh Nhật Bản.' },
  { id: 'tv', name: 'Tivi màn hình lớn', price: 50000, category: 'entertainment', description: 'Xem phong cảnh trên màn hình rộng.' },
  { id: 'sofa', name: 'Sofa', price: 30000, category: 'entertainment', description: 'Thêm chỗ ngồi ở góc giải trí.' },
  { id: 'console', name: 'Máy chơi game', price: 45000, category: 'entertainment', description: 'Chơi game thư giãn ở góc tivi.' },
  { id: 'gaming', name: 'Bộ máy tính gaming', price: 150000, category: 'entertainment', slot: 'computer', description: 'Thay máy tính thường để học hoặc xem phong cảnh.' },
  { id: 'plant', name: 'Cây cảnh nhỏ', price: 1000, category: 'decor', description: 'Đặt một chậu cây xanh cạnh giường.' },
  { id: 'flowers', name: 'Chậu hoa', price: 2000, category: 'decor', description: 'Đặt hoa bên cửa sổ.' },
  { id: 'picture', name: 'Tranh treo tường', price: 3000, category: 'decor', description: 'Trang trí phòng bằng tranh phong cảnh.' },
  { id: 'curtains', name: 'Rèm cửa', price: 4000, category: 'decor', description: 'Thêm rèm xanh hai bên cửa sổ.' },
  { id: 'rug', name: 'Thảm trải sàn', price: 5000, category: 'decor', description: 'Trải thảm hoa văn giữa phòng.' },
  { id: 'light', name: 'Đèn trang trí', price: 6000, category: 'decor', description: 'Bật hoặc tắt đèn cạnh giường.' },
  { id: 'fish', name: 'Bể cá', price: 15000, category: 'decor', description: 'Đặt bể cá ở góc phòng.' },
  { id: 'clock', name: 'Đồng hồ treo tường', price: 2000, category: 'decor', description: 'Trang trí tường cạnh tủ đồ.' },
]

export const furniture = items.map((item) => ({
  slot: item.id,
  image: '/assets/home/' + item.id + '.png',
  description: item.hp && '+' + item.hp + ' sức khỏe mỗi lần nghỉ.',
  ...item,
}))
export const byId = Object.fromEntries(furniture.map((item) => [item.id, item]))
export const levels = [
  { count: 0, name: 'Mới sang Nhật' },
  { count: 3, name: 'Ổn định cuộc sống' },
  { count: 8, name: 'Đầy đủ tiện nghi' },
  { count: 15, name: 'Cuộc sống thoải mái' },
  { count: 25, name: 'Ngôi nhà mơ ước' },
]
export const cooldown = stressConfig.cooldown.rest
export const initialHome = {
  owned: ['futon'], equipped: { bed: 'futon' }, lights: { light: true, lamp: true },
  level: 1, value: 0, lastRest: null,
}

export function restPower({ equipped }) {
  const bed = byId[equipped.bed]
  return bed ? bed.hp + (byId[equipped.cooling]?.hp ?? 0) : 0
}

export function foodHealth(health, home) {
  return home?.equipped.fridge ? Math.round(health * 1.1) : health
}

export function changeFurniture(home, farm, id, action) {
  if (!Object.hasOwn(byId, id)) return { error: 'Không tìm thấy món đồ.' }
  const item = byId[id]
  const owned = home.owned.includes(id)
  const equipped = { ...home.equipped }
  if (action === 'buy') {
    if (owned) return { error: 'Bạn đã sở hữu món đồ này.' }
    if (farm.money < item.price) return { error: 'Bạn chưa đủ tiền mua ' + item.name + '.' }
    const collection = [...home.owned, id]
    const count = collection.length - 1
    const level = levels.filter((entry) => count >= entry.count).length
    equipped[item.slot] = id
    return {
      farm: { ...farm, money: farm.money - item.price },
      home: { ...home, owned: collection, equipped, level, value: home.value + item.price },
    }
  }
  if (!owned) return { error: 'Bạn chưa sở hữu món đồ này.' }
  if (action === 'equip') equipped[item.slot] = id
  else if (action === 'store' && equipped[item.slot] === id) delete equipped[item.slot]
  else return { error: 'Không thể thay đổi món đồ này.' }
  return { home: { ...home, equipped } }
}

export function restAtHome(home, farm, now, stress = 0) {
  const power = restPower(home)
  if (!power) return { error: 'Hãy đặt giường hoặc đệm để nghỉ.' }
  if (farm.health >= 100 && !stress) return { error: 'Đã đầy sức khỏe và không còn Stress.' }
  if (home.lastRest !== null && now < home.lastRest + cooldown) return { error: 'Chưa đến lượt nghỉ tiếp theo.' }
  return {
    farm: { ...farm, health: Math.min(100, farm.health + power) },
    home: { ...home, lastRest: now },
  }
}
