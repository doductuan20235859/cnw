import { useEffect, useRef, useState } from 'react'
import { BookOpen, Camera, Check, Coins, Map, MapPin, MessageCircle, Search, ShoppingBag, Utensils } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore.js'
import { yen } from '../../../shared/features/job/lotusRules.js'
import { destinations, events, getActivity, TP } from '../../../shared/features/travel/destinations.js'
import { reserve } from '../../../shared/features/journey/rules.js'
import { blocked, cost } from '../../../shared/features/travel/travelRules.js'
import { Scene } from './Artwork.jsx'
import MapPage, { Quests } from './Map.jsx'
import Journal, { Summary } from './Journal.jsx'
import Minigame from './Minigames.jsx'
import './travel.css'

import Special from './Special.jsx'
const icons = { special: Map, photo: Camera, find: Search, cook: Utensils, quiz: MessageCircle, meal: Utensils, shop: ShoppingBag }
function Transit({ place, action, trip }) {
  useEffect(() => {
    const timer = setTimeout(() => action({ type: 'arrive', trip: trip.id }), 2800)
    return () => clearTimeout(timer)
  }, [action,trip.id])
  return <>
    <h2>Tàu đến {place.name} · {place.jp}</h2>
    <Scene place={place}><div className="jp-train"><i/><i/><i/><i/><i/></div></Scene>
    <button onClick={() => action({ type: 'arrive', trip: trip.id })}>Bỏ qua</button>
  </>
}

function Explore({ travel, action, balance }) {
  const rent = useGameStore(reserve)
  const trip = travel.active
  const place = destinations[trip.place]
  const [selection, choose] = useState(null)
  const [leaving, confirm] = useState(false)
  if (trip.arriving) return <Transit action={action} place={place} trip={trip} />
  const current = getActivity(place, trip.current)
  const selected = getActivity(place, selection)
  function dispatch(type, result) {
    action({ type, trip: trip.id, action: trip.current || selection, result })
    confirm(false)
    choose(null)
  }
  return <>
    <div className="jp-row"><h2>{place.name} · {place.jp}</h2>
      <strong className="jp-tp">{Array.from({length:TP},(_,i) => <i key={i} data-used={i>=trip.tp}/>)} {trip.tp}/{TP} TP</strong>
    </div>
    {current ? <section className="jp-panel">
      <div className="jp-row"><h2>{current.name}</h2><small>Đã trừ {current.tp} TP · {yen(cost(trip,current))}</small></div>
      {current.kind==='special' ? <Special trip={trip} finish={result=>dispatch('finish',result)}/> : <Minigame key={current.id} place={place} activity={current} weather={trip.weather} finish={result => dispatch('finish', result)}/>}
    </section> : <>
      {trip.event && <p className="jp-notice">{events[trip.event]}</p>}
      {trip.feedback && <div role="status" className="jp-notice">{trip.feedback}</div>}
      <div className="jp-explore">
        <Scene place={place} weather={trip.weather}>{place.activities.map(a => {
          const Icon = trip.completed.includes(a.id) ? Check : icons[a.kind]
          return <button key={a.id} title={a.name} aria-label={a.name} aria-pressed={selection === a.id} className="jp-hot"
            style={{ left: a.x+'%',top: a.y+'%' }} onClick={() => choose(a.id)}><Icon size={18}/></button>
        })}</Scene>
      </div>
      {selected ? <section className="jp-panel">
        <div className="jp-row"><b>{selected.name}</b><strong>{selected.tp} TP · {yen(cost(trip,selected))}</strong></div>
        {!!rent && <small>Sau hoạt động và tiền trọ {yen(balance-cost(trip,selected)-rent)}</small>}
        <button className="jp-primary" disabled={!!blocked(travel,balance,selected)} onClick={() => dispatch('start')}>
          {blocked(travel,balance,selected) || 'Bắt đầu hoạt động'}</button>
      </section> : <p><MapPin size={16}/> Chạm vào cảnh hoặc chọn hoạt động bên dưới. Mỗi hoạt động chơi một lần trong chuyến.</p>}
      <div className="jp-grid">{place.activities.map(a => {
        const Icon = icons[a.kind]
        return <button data-action={a.id} key={a.id} aria-pressed={selection === a.id} onClick={() => choose(a.id)}>
          <Icon size={18}/><span>{a.name}<small>{blocked(travel,balance,a) || a.tp+' TP · '+yen(cost(trip,a))}{trip.plan.includes(a.id) && ' · Lịch trình'}</small></span>
        </button>
      })}</div>
      <Quests place={place} travel={travel}/>
    </>}
    {leaving ? <section className="jp-panel">
      <p>{current ? 'Dừng lượt sẽ mất kết quả chưa lưu.' : 'Bạn muốn kết thúc chuyến đi tại đây?'} Không hoàn lại phí và TP đã dùng.</p>
      <div className="jp-row"><button onClick={() => confirm(false)}>Chơi tiếp</button>
        <button onClick={() => dispatch(current ? 'abandon' : 'end')}>{current ? 'Bỏ lượt' : 'Xác nhận kết thúc'}</button></div>
    </section> : <button onClick={() => confirm(true)}>{current ? 'Dừng hoạt động' : 'Kết thúc chuyến đi'}</button>}
  </>
}

export default function TravelPage() {
  const travel = useGameStore(s => s.travel)
  const balance = useGameStore(s => s.farm.money)
  const action = useGameStore(s => s.travelAction)
  const [journal, setJournal] = useState(false)
  const heading = useRef(null)
  useEffect(() => {
    if (heading.current.getBoundingClientRect().top < 0) heading.current.scrollIntoView({ block: 'start' })
  }, [travel.active?.current, travel.active?.arriving, travel.summary, journal])
  const props = { travel, balance, action }
  return <div className="jp" lang="vi">
    <header className="jp-row" ref={heading}><h1>Du lịch Nhật Bản</h1><strong><Coins size={17}/> {yen(balance)}</strong></header>
    {!travel.summary && !travel.active && <nav className="jp-wrap">
      <button aria-pressed={!journal} onClick={() => setJournal(false)}><Map size={17}/> Bản đồ</button>
      <button aria-pressed={journal} onClick={() => setJournal(true)}><BookOpen size={17}/> Nhật ký</button>
    </nav>}
    {travel.active ? <Explore {...props}/> : travel.summary ? <Summary {...props}/> :
      journal ? <Journal {...props}/> : <MapPage {...props}/>}
  </div>
}
