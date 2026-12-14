import { useRef, useState } from 'react'
import { Check, TrainFront } from 'lucide-react'
import { yen } from '../../../shared/features/job/lotusRules.js'
import { available, gifts, percent, places, progress, shopGift, stamps, TP } from '../../../shared/features/travel/destinations.js'
import { Art, Scene } from './Artwork.jsx'
import { estimate } from '../../../shared/features/travel/travelRules.js'

function JapanMap({ selected, choose, travel }) {
  return <div className="jp-map">
    <svg viewBox="0 0 560 370" aria-hidden="true" width="100%" shapeRendering="crispEdges">
      <defs>
        <pattern id="water" width="48" height="42" patternUnits="userSpaceOnUse">
          <path d="M4 15h6v2h7v-2h5M35 32h8" stroke="#ecffff" fill="none" strokeWidth="2" />
        </pattern>
        <g id="islands" fill="#91bf81" stroke="#407761" strokeWidth="3">
          <path d="M405 12h23l26 20 25 9 16-7-6 19 11 6-31 12-16 19-15-14-19-4-9 18-13-8 7-18 12-4-5-20Z"/>
          <path d="M396 102l14 6 12-10 9 32-16 19 4 14-12 13 6 24-14 17-11 9-8-15-20 21-13-5-10 10-29 6-17-7-9 16-14-7-15 12-5 25-18-6-14-24-15-11-20-1-19 8-34-3-35 13 12-20 19-6 18-15 43-4 20-10 28 16 17-23 20-5 11-23 10-2-2 20 18-4 14-14 13-3 29-24 10-24 14-8Z"/>
          <path d="M137 275l28-19 32-4 7 10-20 18-13-5-20 18-8-12Z M78 265l29-7 18 20-8 37-19 17-3-21-16-15 9-13-16-8Z M47 320h12v9H47Z M26 343h10v8H26Z M335 152l8-10 6 8-10 8Z"/>
        </g>
      </defs>
      <rect width="560" height="370" fill="url(#water)" />
      <use href="#islands" y="6" opacity=".48" />
      <use href="#islands" />
      <path d="M234 237L207 263M248 245L286 281M394 201L426 196" fill="none" stroke="#315858" strokeWidth="2" strokeDasharray="4 3"/>
      <path d="M231 233h7v7h-7ZM245 241h7v7h-7ZM391 198h7v7h-7Z" fill="#295746" />
      <path d="M115 240L180 223 213 228 264 218 321 212 363 182 403 122M421 37L456 60" stroke="#679967" strokeWidth="12" fill="none" strokeDasharray="10 5" />
      <path d="M76 273L76 327 19 363" stroke="#659e9b" strokeDasharray="6 5" fill="none" />
    </svg>
    <div className="jp-cartouche"><b>日本</b><span>Nhật Bản</span></div>
    {places.map(p => <button type="button" key={p.id} aria-label={p.name} className="jp-pin" data-id={p.id}
      style={{ left: p.marker[0] + '%', top: p.marker[1] + '%' }} aria-pressed={selected === p}
      onMouseEnter={() => choose(p)} onFocus={() => choose(p)} onClick={() => choose(p)}>
      <Art icon={p.symbol} size={21} />{progress(travel, p).first && <Check size={13} />}
      {selected === p && <span>{p.name}</span>}
    </button>)}
  </div>
}

export function Quests({ place, travel }) {
  const { done, scores } = progress(travel, place)
  return <section className="jp-panel">
    <h2>Nhiệm vụ · {percent(travel, place)}%</h2>
    {place.quests.map(q => <div className="jp-line" key={q.id}>
      <div><b>{q.name}</b><small>{q.reward}</small></div>
      <strong>{done.includes(q.id) ? '✓' : (scores[q.id] || 0) + '/' + q.target}</strong>
    </div>)}
    <small>Đủ bộ · {place.title} và {gifts.find(g => g.id === place.special).name}</small>
  </section>
}

import { useGameStore } from '../../stores/gameStore.js'
import { reserve, target } from '../../../shared/features/journey/rules.js'

function Planner({ place, balance, action, cancel, travel }) {
  const s = useGameStore()
  const short = s.run.challenge && s.run.left<2
  const [plan, setPlan] = useState([])
  const { tp, total } = estimate(place, plan)
  return <>
    <div className="jp-row"><h2>Lịch trình · {place.name}</h2><button onClick={cancel}>Đổi điểm đến</button></div>
    <section className="jp-panel">
      <b>Chọn hoạt động · {tp}/{TP} TP</b>
      <p>Bạn có thể đổi kế hoạch khi tới nơi. Phí hoạt động chỉ trừ lúc bắt đầu.</p>
      {place.activities.map(a => {
        const picked = plan.includes(a.id)
        const owned = a.kind === 'shop' && travel.gifts.includes(shopGift(place).id)
        return <label key={a.id} className="jp-line">
          <span><input type="checkbox" checked={picked} disabled={owned || (!picked && tp + a.tp > TP)}
            onChange={() => setPlan(picked ? plan.filter(id => a.id !== id) : [...plan, a.id])} /> {a.name}</span>
          <strong>{owned ? 'Đã sở hữu quà' : a.tp+' TP · '+yen(a.price)}</strong>
        </label>
      })}
    </section>
    <section className="jp-panel jp-ticket">
      <div className="jp-row">Số dư<b>{yen(balance)}</b></div>
      <div className="jp-row">Vé · thanh toán ngay<b>{yen(place.fare)}</b></div>
      <div className="jp-row">Tổng dự kiến<b>{yen(total)}</b></div>
      <div className="jp-row">{balance < total ? 'Còn thiếu cho lịch trình' : 'Còn lại dự kiến'}<b>{yen(Math.abs(balance - total))}</b></div>
      <p>Vé và hoạt động đã bắt đầu không được hoàn tiền.</p>
      {s.run.challenge && <p>Sau vé và tiền trọ {yen(balance-place.fare-reserve(s))}</p>}
      {s.run.challenge && <p>2 lượt · Sau lịch trình, trọ và kế hoạch trả nợ {yen(balance-total-reserve(s)-target(s))}. {short && 'Không đủ lượt tuần này.'}</p>}
      <button className="jp-primary" disabled={short || balance < place.fare} onClick={() => action({ type: 'depart', place: place.id, plan })}>
        <TrainFront size={17} /> {balance < place.fare ? 'Thiếu ' + yen(place.fare - balance) + ' tiền vé' : 'Xác nhận khởi hành · ' + yen(place.fare)}
      </button>
    </section>
  </>
}

export default function MapPage({ travel, balance, action }) {
  const [place, choose] = useState(available[0])
  const [planning, plan] = useState(false)
  const preview = useRef(null)
  if (planning) return <Planner place={place} balance={balance} action={action} travel={travel} cancel={() => plan(false)} />
  const items = gifts.filter(g => g.place === place.id)
  const total = available.reduce((sum, p) => sum + percent(travel, p), 0)
  return <>
    <div className="jp-row"><h2>Bản đồ hành trình</h2><b>{stamps(travel).length}/{available.length} tem · {Math.round(total / available.length)}% khám phá</b></div>
    <div className="jp-atlas">
      <JapanMap selected={place} choose={choose} travel={travel} />
      <section className="jp-panel jp-preview" ref={preview}>
        {place.activities ? <Scene place={place} /> : <Art icon={place.symbol} size={68} />}
        <div className="jp-row"><h2>{place.name} · {place.jp}</h2><strong>{yen(place.fare)}</strong></div>
        <p>{place.about}</p>
        {place.activities ? <>
          <small>{percent(travel, place)}% khám phá · {items.filter(g => travel.gifts.includes(g.id)).length}/{items.length} quà</small>
          <button className="jp-primary" onClick={() => { preview.current.closest('.jp').scrollIntoView({ block: 'start' }); plan(true) }}>Lập lịch trình</button>
        </> : <b>Chưa mở tuyến</b>}
      </section>
    </div>
    <div className="jp-grid jp-places">
      {places.map(p => <button key={p.id} data-place={p.id} aria-pressed={place === p} onClick={() => { choose(p); preview.current.scrollIntoView({ block: 'nearest' }) }}>
        <Art icon={p.symbol} size={25} /><span>{p.name} · {p.jp}<small>{yen(p.fare)} · {p.activities ? (progress(travel, p).first ? '✓ ' : '') + percent(travel, p) + '%' : 'Sắp mở'}</small></span>
      </button>)}
    </div>
    {place.activities && <>
      <section className="jp-panel"><h2>Trải nghiệm ở {place.name}</h2>
        <p>{place.activities.map(a => a.name).join(' · ')}</p>
        <div className="jp-wrap">{items.map(g => <span key={g.id}><Art icon={g.icon} size={21} /> {g.name}</span>)}</div>
      </section>
      <Quests place={place} travel={travel} />
    </>}
  </>
}
