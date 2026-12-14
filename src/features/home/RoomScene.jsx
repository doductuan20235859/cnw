import { useState } from 'react'
import { BedDouble, Shirt, UserRound } from 'lucide-react'
import { byId } from '../../../shared/features/home/homeRules.js'
import { RoomMemories } from '../travel/Decoration.jsx'
import { stressConfig } from '../../../shared/features/stress/stressConfig.js'

import { positions, objectLayer } from './layout.js'

const fixtures = [
  { id: 'wardrobe', name: 'Tủ đồ', action: 'Xem nội thất đã sở hữu' },
  { id: 'mirror', name: 'Gương', action: 'Xem nhân vật' },
  { id: 'dining', name: 'Bàn ăn', action: 'Ngồi ăn hoặc học' },
]

const actions = {
  bed: 'Nghỉ ngơi và ngủ đêm', desk: 'Học tiếng Nhật', folding: 'Học tiếng Nhật',
  shelf: 'Xem tiến trình', computer: 'Học tập và giải trí',
  tv: 'Xem phong cảnh', fridge: 'Đi chợ',
}

export default function RoomScene({ home, editing, onInteract, sleeping, children }) {
  const [hint, setHint] = useState('')
  const placed = Object.entries(home.equipped).filter(([slot]) => !slot.startsWith('travel-')).map(([,id]) => byId[id])
  return <div className="room-scene" role="group" aria-label="Không gian phòng trọ">
    {[...fixtures, ...placed].map((item) => {
      const { id, slot, name } = item
      const [x, baseline, width, height, layer] = positions[id] ?? positions[slot]
      const isLight = Object.hasOwn(home.lights, id)
      let action = item.action ?? stressConfig.entertainment[id]?.label ?? actions[id] ?? actions[slot] ?? 'Xem công dụng'
      if (isLight) action = home.lights[id] ? 'Tắt đèn' : 'Bật đèn'
      if (editing && slot) action = 'Thay đổi hoặc cất'
      const label = name + ' · ' + action
      const elementStyle = {
        left: (x - width / 2) + '%', bottom: (100 - baseline) + '%',
        width: width + '%', height: height + '%', zIndex: children ? objectLayer(item, layer) : layer,
      }
      return <button key={id} type="button" className="room-object" style={elementStyle}
        data-item={id} data-slot={slot} data-lit={home.lights[id]} aria-label={label}
        onPointerEnter={() => setHint(label)} onPointerLeave={() => setHint('')}
        onFocus={() => setHint(label)} onBlur={() => setHint('')}
        onClick={() => { setHint(''); onInteract(item) }}>
        {slot && <img src={item.image} alt="" draggable={false} />}
        {id === 'wardrobe' && <Shirt size={18} />}
        {id === 'mirror' && <UserRound size={18} />}
        {id === 'dining' && <>
          <img src="/assets/home/dining.png" alt="" />
          <img src="/assets/home/cushion.png" alt="" className="room-seat" />
          <img src="/assets/ramen.png" alt="" className="room-meal room-pixel" />
        </>}
        {slot === 'bed' && (sleeping ? <b className="room-sleep">Zzz</b> : <BedDouble size={18} />)}
        {children && id === 'dining' && <span className="meal-steam" aria-hidden="true"><i/><i/><i/></span>}
        {id === 'fan' && <span className="room-blades" />}
        {slot === 'computer' && !home.equipped.desk && <span className="room-stand" />}
        {id === 'lamp' && !home.equipped.desk && <span className="room-stand" />}
      </button>
    })}
    <RoomMemories equipped={home.equipped} editing={editing} />
    {children}
    {hint && <span className="room-hint">{hint}</span>}
  </div>
}
