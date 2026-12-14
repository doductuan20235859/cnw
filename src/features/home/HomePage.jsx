import { WorldContext } from '../world/context.js'
import { useContext, useEffect, useRef, useState } from 'react'
import { Armchair, BedDouble, BookOpen, Boxes, HeartPulse, ShoppingBag, X } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useGameStore } from '../../stores/gameStore.js'
import { avatars } from '../../../shared/data/characters.js'
import { japanesePoints } from '../../../shared/features/study/studyProgress.js'
import { yen } from '../../../shared/features/job/lotusRules.js'
import { cooldown, furniture, levels, restPower } from '../../../shared/features/home/homeRules.js'
import RoomScene from './RoomScene.jsx'
import FurnitureShop from './FurnitureShop.jsx'
import RoomRecovery, { Entertainment } from '../stress/RoomRecovery.jsx'
import { stressConfig } from '../../../shared/features/stress/stressConfig.js'
import { restRelief } from '../../../shared/features/stress/stressRules.js'
import './home.css'

function RestButton({ lastRest, power, health, onRest }) {
  const stress = useGameStore(s => s.stress)
  const [now, setNow] = useState(Date.now)
  const remaining = Math.max(0, Math.ceil(((lastRest ?? 0) + cooldown - now) / 1000))
  const waiting = remaining > 0
  useEffect(() => {
    if (!waiting) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [waiting])
  const time = [Math.floor(remaining / 60), remaining % 60].map((n) => String(n).padStart(2, '0')).join(':')
  let label = 'Nghỉ ngơi'
  if (!power) label = 'Cần đặt giường'
  else if (health >= 100 && !stress) label = 'Đã đầy sức'
  if (waiting) label = 'Nghỉ sau ' + time
  return <button type="button" className="room-primary" disabled={waiting || !power || (health >= 100 && !stress)}
    onClick={() => { setNow(Date.now()); onRest() }}><BedDouble size={17} /> {label}</button>
}

const scenes = [
  { name: 'Chiều trên ruộng sen', image: '/assets/lotus-field.png' },
  { name: 'Phố Nhật Bản', image: '/assets/japanese-city.png' },
]

export function RoomDialog({ item, home, player, farm, editing, onChange, onClose }) {
  const dialog = useRef(null)
  const [channel, setChannel] = useState(0)
  const study = useGameStore((state) => state.study)
  const stress = useGameStore(s => s.stress)
  const avatar = avatars.find(({ id }) => player.avatarId === id)
  const { id, slot } = item
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  const alternatives = furniture.filter((entry) => entry.slot === slot && entry.id !== id && home.owned.includes(entry.id))
  const character = id === 'mirror'
  const learning = id === 'shelf' || id === 'folding'
  const screen = slot === 'tv' || slot === 'computer'
  return <dialog ref={dialog} className="room-dialog" aria-labelledby="room-dialog-name" onCancel={onClose}
    onClick={(event) => { if (event.target === dialog.current) onClose() }}>
    <div className="room-dialog-body">
      <div className="room-row"><h2 id="room-dialog-name">{item.name}</h2>
        <button type="button" aria-label="Đóng" onClick={onClose}><X size={18} /></button>
      </div>
      {character ? <>
        <img className="room-pixel" src={avatar.image} width="80" height="80" alt="" />
        <strong>{player.name} · {player.age} tuổi</strong>
        <p>Sức khỏe {farm.health}/100 · {yen(farm.money)} · Tiếng Nhật {japanesePoints(study)} điểm · Stress {stress}/100</p>
      </> : <>
        {(!screen || editing) && <img src={item.image} alt="" />}
        <p>{item.description}</p>
        {!editing && stressConfig.entertainment[id] && <Entertainment id={id} onDone={onClose} />}
        {learning && !editing && <strong>{japanesePoints(study)}/92 chữ thành thạo · {Object.keys(study.completed).length}/20 bài đã qua</strong>}
        {(learning || slot === 'computer') && !editing && <Link to="/game/study"><BookOpen size={17} /> Học tiếng Nhật</Link>}
        {screen && !editing && <>
          <img className="room-show" src={scenes[channel].image} alt={scenes[channel].name} />
          <div className="room-row"><strong>{scenes[channel].name}</strong>
            <button type="button" onClick={() => setChannel((channel + 1) % scenes.length)}>Đổi kênh</button>
          </div>
        </>}
        {alternatives.map((other) => <button key={other.id} type="button" onClick={() => onChange(other, 'equip')}>Thay bằng {other.name.toLowerCase()}</button>)}
        <button type="button" onClick={() => onChange(item, 'store')}>Cất vào tủ</button>
      </>}
    </div>
  </dialog>
}

export default function HomePage({ player }) {
  const home = useGameStore((state) => state.home)
  const farm = useGameStore((state) => state.farm)
  const change = useGameStore((state) => state.changeFurniture)
  const rest = useGameStore((state) => state.restAtHome)
  const toggleLight = useGameStore((state) => state.toggleRoomLight)
  const navigate = useNavigate()
  const world = useContext(WorldContext)
  const { search } = useLocation()
  const [mode, setMode] = useState(search==='?tab=owned' ? 'owned' : 'shop')
  const [detail, setDetail] = useState(null)
  const [notice, setNotice] = useState(null)
  const room = useRef(null)
  const catalog = useRef(null)
  const count = home.owned.length - 1
  const next = levels[home.level]
  const power = restPower(home)

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 2900)
    return () => clearTimeout(timer)
  }, [notice])

  async function arrange(item, action) {
    const result = await change(item.id, action)
    setDetail(null)
    if (result.error) return setNotice({ text: result.error })
    const placed = action === 'store' ? 'Đã cất ' : 'Đã đặt '
    const payment = action === 'buy' ? ' · −' + yen(item.price) : ''
    const upgraded = result.home.level > home.level
    setNotice({ text: placed + item.name.toLowerCase() + payment, upgraded, item })
  }

  async function sleep() {
    if (world) return world.act('rest','Nghỉ ngơi')
    const result = await rest()
    if (!result) return
    if (result.error) return setNotice({ text: result.error })
    setNotice({ text: '+' + (result.farm.health - farm.health) + ' sức khỏe', sleeping: true })
  }

  function openPanel(panel) {
    setMode(panel)
    if (world && panel === 'edit') room.current.scrollIntoView({ block: 'start' })
    if (panel === 'owned' || (panel === 'shop' && mode !== 'edit')) catalog.current.scrollIntoView({ block: 'start' })
  }

  function showRoom() {
    setNotice(null)
    if (world) return world.closePanel()
    room.current.scrollIntoView({ block: 'start' })
  }

  function interact(item) {
    if (mode === 'edit' && item.slot) return setDetail(item)
    if (item.id === 'wardrobe') return openPanel('owned')
    if (item.slot === 'bed') return sleep()
    if (item.id === 'desk') return navigate('/game/study')
    if (item.id === 'fridge' || item.id === 'dining') return navigate('/game/shop')
    if (Object.hasOwn(home.lights, item.id)) return toggleLight(item.id)
    setDetail(item)
  }

  return <div className="room-page" ref={room}>
    <header className="room-row">
      <h1>Phòng trọ</h1>
      <strong className="room-level" key={home.level}>Cấp {home.level} · {levels[home.level - 1].name}</strong>
    </header>
    <section className="lotus-card room-card" aria-label="Phòng của bạn">
      {(!world || mode === 'edit') && <RoomScene home={home} editing={mode === 'edit'} onInteract={interact} sleeping={notice?.sleeping} />}
      <div className="room-stats">
        <div><span>Nội thất đã mua</span><strong>{count} món</strong></div>
        <div><span>Tổng giá trị</span><strong>{yen(home.value)}</strong></div>
        <div><span>Mỗi lần nghỉ</span><strong><HeartPulse size={16} /> +{power} HP</strong><small>−{restRelief(home)} Stress</small></div>
      </div>
      <div className="room-progress">
        <progress aria-label="Tiến độ nâng cấp phòng" max={next?.count ?? count} value={count} />
        <span>{next ? 'Còn ' + (next.count - count) + ' món lên cấp ' + (home.level + 1) : 'Đã đạt cấp cao nhất'}</span>
      </div>
    </section>
    <div className="room-controls">
      <RestButton key={home.lastRest} lastRest={home.lastRest} health={farm.health} power={power} onRest={sleep} />
      <button type="button" aria-pressed={mode === 'shop'} onClick={() => openPanel('shop')}><ShoppingBag size={17} /> Mua nội thất</button>
      <button type="button" aria-pressed={mode === 'edit'} onClick={() => openPanel(mode === 'edit' ? 'shop' : 'edit')}><Armchair size={17} /> {mode === 'edit' ? 'Xong' : 'Trang trí phòng'}</button>
      <button type="button" aria-pressed={mode === 'owned'} onClick={() => openPanel('owned')}><Boxes size={17} /> Tủ đồ ({home.owned.length})</button>
    </div>
    {!power && <p>Hãy mở Tủ đồ để đặt lại đệm hoặc giường.</p>}
    <RoomRecovery />
    <div ref={catalog} className="room-catalog-wrap">
      <FurnitureShop key={mode} mode={mode} home={home} money={farm.money} onChange={arrange}
        onRoom={showRoom} />
    </div>
    {detail && <RoomDialog item={detail} home={home} player={player} farm={farm} editing={mode === 'edit'}
      onChange={arrange} onClose={() => setDetail(null)} />}
    {notice && <div role="status" className="room-toast" key={notice.text}>
      {notice.upgraded && <strong>Lên cấp {home.level} · {levels[home.level - 1].name}</strong>}
      {notice.text}
      {notice.item && <button type="button" onClick={showRoom}>Xem phòng</button>}
    </div>}
  </div>
}
