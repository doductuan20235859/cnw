import { Link } from 'react-router-dom'
import { useGameStore } from '../../stores/gameStore.js'
import { Art, Photo } from './Artwork.jsx'
import { getGift, slots } from '../../../shared/features/travel/destinations.js'

function souvenirs(travel) {
  return [...travel.gifts.map(getGift), ...travel.album.map(photo => ({ ...photo, slot: 'wall' }))]
}

export function DisplayButton({ item }) {
  const current = useGameStore(s => s.home.equipped['travel-'+item.slot])
  const action = useGameStore(s => s.travelAction)
  return <button onClick={() => action({ type: 'display', id: item.id })}>
    {current === item.id ? 'Cất vào tủ' : item.slot === 'wall' ? 'Treo trong phòng' : 'Đặt vào phòng'}
  </button>
}

export function TravelCabinet() {
  const travel = useGameStore(s => s.travel)
  const items = souvenirs(travel)
  if (!items.length) return <p>Bạn chưa có kỷ niệm. <Link to="/game/travel"><b>Khám phá Nhật Bản →</b></Link></p>
  return <ul className="room-products">{items.map(item =>
    <li key={item.id} className="lotus-card room-product">
      {item.frame ? <Photo photo={item} /> : <Art icon={item.icon} size={65} />}
      <div className="room-product-info"><h3>{item.name}</h3><p>{slots[item.slot]}</p><DisplayButton item={item} /></div>
    </li>)}</ul>
}

export function RoomMemories({ equipped, editing }) {
  const travel = useGameStore(s => s.travel)
  const action = useGameStore(s => s.travelAction)
  return souvenirs(travel).filter(item => equipped['travel-'+item.slot] === item.id).map(item =>
    <button key={item.id} className={'jp-decor jp-decor-'+item.slot}
      title={item.name} aria-label={'Cất '+item.name} disabled={!editing}
      onClick={() => action({ type: 'display', id: item.id })}>
      {item.frame ? <Photo photo={item} /> : <Art icon={item.icon} size="100%" />}
    </button>)
}
