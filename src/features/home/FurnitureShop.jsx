import { useGameStore } from '../../stores/gameStore.js'
import { reserve, target } from '../../../shared/features/journey/rules.js'
import { useState } from 'react'
import { ArrowUp, Check, Coins } from 'lucide-react'
import { yen } from '../../../shared/features/job/lotusRules.js'
import { byId, categories, furniture } from '../../../shared/features/home/homeRules.js'
import { TravelCabinet } from '../travel/Decoration.jsx'
import { stressConfig } from '../../../shared/features/stress/stressConfig.js'

export default function FurnitureShop({ home, money, mode, onChange, onRoom }) {
  const s = useGameStore()
  const [category, setCategory] = useState('all')
  const [ownership, setOwnership] = useState('all')
  const [price, setPrice] = useState('all')
  const shopping = mode === 'shop'
  const visible = furniture.filter((item) => {
    const owned = home.owned.includes(item.id)
    const active = home.equipped[item.slot] === item.id
    if (category !== 'all' && category !== item.category) return false
    if (!shopping && !owned) return false
    if (ownership === 'new' && owned) return false
    if (ownership === 'owned' && !owned) return false
    if (ownership === 'active' && !active) return false
    if (ownership === 'stored' && (!owned || active)) return false
    if (price === 'affordable' && item.price > money) return false
    if (price === 'low' && item.price > 5000) return false
    if (price === 'mid' && (item.price <= 5000 || item.price > 20000)) return false
    if (price === 'high' && item.price <= 20000) return false
    return true
  })
  return <section className="room-catalog" aria-label="Nội thất">
    <div className="room-row">
      <h2>{shopping ? 'Cửa hàng nội thất' : mode === 'edit' ? 'Trang trí phòng' : 'Tủ đồ của bạn'}</h2>
      <strong className="room-money" key={money}><Coins size={16} /> {yen(money)}</strong>
    </div>
    {mode === 'edit' && <p>Nhấn vào đồ trong phòng để cất hoặc thay thế. Chọn món trong tủ để đặt lại.</p>}
    <div className="room-categories" role="group" aria-label="Danh mục nội thất">
      <button type="button" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>Tất cả</button>
      {!shopping && <button type="button" aria-pressed={category === 'travel'} onClick={() => setCategory('travel')}>Du lịch</button>}
      {Object.entries(categories).map(([id, name]) =>
        <button key={id} type="button" aria-pressed={category === id} onClick={() => setCategory(id)}>{name}</button>)}
    </div>
    {category === 'travel' ? <TravelCabinet /> : <>
    <div className="room-filters">
      <select aria-label="Trạng thái sở hữu" value={ownership} onChange={(event) => setOwnership(event.target.value)}>
        <option value="all">Mọi trạng thái</option>
        {shopping && <option value="new">Chưa sở hữu</option>}
        {shopping && <option value="owned">Đã sở hữu</option>}
        <option value="active">Đang dùng</option>
        <option value="stored">Đã cất</option>
      </select>
      <select aria-label="Mức giá" value={price} onChange={(event) => setPrice(event.target.value)}>
        <option value="all">Mọi mức giá</option>
        {shopping && <option value="affordable">Vừa túi tiền</option>}
        <option value="low">Đến 5.000 ¥</option>
        <option value="mid">Trên 5.000 đến 20.000 ¥</option>
        <option value="high">Trên 20.000 ¥</option>
      </select>
      <button type="button" onClick={onRoom}><ArrowUp size={15} /> Xem phòng</button>
    </div>
    {!visible.length && <p role="status">Chưa có món nào phù hợp với bộ lọc.</p>}
    <ul className="room-products">{visible.map((item) => {
      const owned = home.owned.includes(item.id)
      const current = byId[home.equipped[item.slot]]
      const active = current === item
      const shortfall = item.price - money
      const action = active ? 'store' : owned ? 'equip' : 'buy'
      return <li key={item.id} className="lotus-card room-product" data-product={item.id}>
        <div className="room-preview"><img src={item.image} alt="" /></div>
        <div className="room-product-info">
          <small data-active={active}>{active && <Check size={14} />}{active ? 'Đang dùng' : owned ? 'Đã sở hữu' : 'Chưa sở hữu'}</small>
          <h3>{item.name}</h3>
          <p>{item.description}</p>
          {stressConfig.rest[item.id] && <small>−{stressConfig.rest[item.id]} Stress khi nghỉ</small>}
          {stressConfig.entertainment[item.id] && <small>{stressConfig.entertainment[item.id].label} · −{stressConfig.entertainment[item.id].recovery} Stress</small>}
          {current && !active && <small>Thay {current.name.toLowerCase()}</small>}
          {!owned && s.run.challenge && <small>Sau trọ {yen(money-item.price-reserve(s))} · Còn sau kế hoạch nợ {yen(money-item.price-reserve(s)-target(s))}</small>}
          <strong>{item.price ? yen(item.price) : 'Mặc định'}</strong>
          <button type="button" className={active ? '' : 'room-primary'} disabled={!owned && shortfall > 0}
            onClick={() => onChange(item, action)}>
            {active ? 'Cất vào tủ' : owned ? 'Đặt vào phòng' : shortfall > 0 ? 'Thiếu ' + yen(shortfall) : 'Mua và đặt'}
          </button>
        </div>
      </li>
    })}</ul>
    </>}
  </section>
}
