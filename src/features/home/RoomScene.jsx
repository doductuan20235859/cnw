import { useState } from 'react'
import { BedDouble, Shirt, UserRound } from 'lucide-react'
import { byId } from '../../../shared/features/home/homeRules.js'
import { RoomMemories } from '../travel/Decoration.jsx'
import { stressConfig } from '../../../shared/features/stress/stressConfig.js'

// Percentages of the room image: horizontal center, baseline, width, height, layer.
const positions = {
  wardrobe: [7.5, 49, 11, 42, 1], mirror: [16.2, 45, 5, 35, 1],
  dining: [56, 88, 18, 15, 5],
  bed: [16, 91, 22, 34, 3], cooling: [34, 85, 9, 20, 6],
  ac: [50, 10, 15, 9, 4], desk: [43, 57, 21, 17, 3],
  shelf: [26, 55, 11, 22, 3], chair: [43, 67, 8, 16, 6],
  lamp: [37.3, 46, 4.8, 10, 5], computer: [45, 45, 11, 15, 5],
  gaming: [45, 45, 14, 15, 5], fridge: [94, 58, 11, 26, 3],
  microwave: [80.5, 32, 9, 10, 3], rice: [88, 31, 6, 9, 3],
  washer: [81.5, 58, 11, 19, 3], tv: [63, 54, 17, 18, 3],
  smalltv: [63, 54, 12, 15, 3], sofa: [85, 96, 24, 22, 5],
  console: [68, 62, 8, 8, 4], radio: [57, 62, 6, 8, 4],
  plant: [29, 66, 7, 13, 5], flowers: [59, 35, 6, 10, 3],
  picture: [7.5, 24, 9, 10, 2], clock: [23.5, 16, 6, 9, 2],
  curtains: [50, 38, 49, 36, 1], rug: [54, 96, 37, 28, 1],
  light: [4.8, 72, 8, 24, 5], fish: [88, 74, 13, 15, 4],
}

const fixtures = [
  { id: 'wardrobe', name: 'Tủ đồ', action: 'Xem nội thất đã sở hữu' },
  { id: 'mirror', name: 'Gương', action: 'Xem nhân vật' },
  { id: 'dining', name: 'Bàn ăn', action: 'Đi chợ' },
]

const actions = {
  bed: 'Nghỉ ngơi', desk: 'Học tiếng Nhật', folding: 'Xem tiến trình',
  shelf: 'Xem tiến trình', computer: 'Học tập và giải trí',
  tv: 'Xem phong cảnh', fridge: 'Đi chợ',
}

export default function RoomScene({ home, editing, onInteract, sleeping }) {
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
        width: width + '%', height: height + '%', zIndex: layer,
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
        {id === 'fan' && <span className="room-blades" />}
        {slot === 'computer' && !home.equipped.desk && <span className="room-stand" />}
        {id === 'lamp' && !home.equipped.desk && <span className="room-stand" />}
      </button>
    })}
    <RoomMemories equipped={home.equipped} editing={editing} />
    {hint && <span className="room-hint">{hint}</span>}
  </div>
}
