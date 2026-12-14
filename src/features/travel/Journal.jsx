import { WorldContext } from '../world/context.js'
import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { yen } from '../../../shared/features/job/lotusRules.js'
import { Art, Photo, Scene } from './Artwork.jsx'
import { available, date, destinations, events, getGift, gifts, percent, progress, slots, stamps } from '../../../shared/features/travel/destinations.js'
import { awards } from '../../../shared/features/travel/rewards.js'
import { DisplayButton } from './Decoration.jsx'

function best(photos) {
  return photos.reduce((prev, photo) => !prev || photo.score > prev.score ? photo : prev, null)
}

const weatherName = weather => ({ rain: 'Trời mưa', flowers: 'Hoa anh đào', clear: 'Mây tan' })[weather] || weather

function Passport({ travel }) {
  return <>
    <h2>Hộ chiếu · {stamps(travel).length}/{available.length} tem</h2>
    {available.map(p => {
      const { first, visits, done, scores, sticker } = progress(travel, p)
      const photo = best(travel.album.filter(s => s.place === p.id))
      return <article className="jp-panel jp-pass" key={p.id}>
        <div className="jp-row">
          <div className="jp-seal" data-stamped={!!first}><Art icon={p.symbol} size={40}/>{p.jp}</div>
          <div><h2>{p.name} · {p.jp}</h2>
            <p>{first ? 'Nhận tem '+date(first) : 'Chưa nhận tem'} · {visits} chuyến</p>
            {scores.special!=null && <p>{sticker} Kỷ lục trò đặc trưng · {scores.special}/100</p>}
            <b>{percent(travel,p)}% · {done.length}/{p.quests.length} nhiệm vụ</b>
          </div>
          {photo && <div className="jp-best"><Photo photo={photo}/><small>Ảnh đẹp nhất · {photo.score} điểm</small></div>}
        </div>
        <div className="jp-wrap">{gifts.filter(g => g.place === p.id && travel.gifts.includes(g.id)).map(g =>
          <span key={g.id}><Art icon={g.icon} size={21}/> {g.name}</span>)}</div>
      </article>
    })}
  </>
}

function Album({ travel, action }) {
  const [filter, set] = useState({})
  const [large, zoom] = useState(null)
  const photos = travel.album.filter(p => Object.entries(filter).every(([key, val]) => !val || String(p[key]) === val))
  const fields = [
    ['place','Điểm đến', available.map(p => [p.id,p.name])],
    ['stars','Số sao',[3,2,1,0].map(n => [n,n+' sao'])],
    ['season','Mùa',[...new Set(available.map(p => p.season))].map(s => [s,'Mùa '+s])],
    ['favorite','Tất cả ảnh',[['true','Yêu thích']]],
  ]
  return <>
    <div className="jp-wrap">{fields.map(([key, label, options]) =>
      <select key={key} aria-label={label} onChange={e => { set({ ...filter, [key]: e.target.value }); zoom(null) }}>
        <option value="">{label}</option>
        {options.map(([id,name]) => <option key={id} value={id}>{name}</option>)}
      </select>)}</div>
    {!photos.length && <p>Chưa có ảnh phù hợp. Hãy mang máy ảnh theo trong chuyến đi tới nhé!</p>}
    <div className="jp-grid jp-album">{photos.map(p => <article key={p.id} className="jp-panel" data-large={large === p.id}>
      <button className="jp-polaroid" aria-label={large === p.id ? 'Thu nhỏ' : 'Phóng to'} onClick={() => zoom(large === p.id ? null : p.id)}><Photo photo={p}/></button>
      <b>{destinations[p.place].name} · {p.name}</b>
      <span>{p.score} điểm · {p.stars} sao · {p.season} · {weatherName(p.weather)}</span>
      <small>{date(p.time)} · Zoom ×{(60/p.frame.width).toFixed(2)}</small>
      <div className="jp-wrap"><DisplayButton item={{ ...p, slot: 'wall' }}/>
        <button aria-label="Yêu thích" aria-pressed={!!p.favorite} onClick={() => action({ type: 'favorite', id: p.id })}>
          <Heart size={16} fill={p.favorite ? '#ea7667' : 'none'}/>
        </button></div>
    </article>)}</div>
  </>
}

function Postcard({ trip, action }) {
  const p = destinations[trip.place]
  return <section className="jp-panel jp-post">
    <h3>{trip.sent ? 'Bưu thiếp đã gửi · '+date(trip.sent) : 'Bưu thiếp về nhà'}</h3>
    <Scene place={p} weather={trip.weather} />
    <p>“{p.letter}”</p>
    {trip.sent ? <b>Gia đình · “{p.reply}”</b> : <button onClick={() => action({ type: 'postcard', trip: trip.id })}>Gửi bưu thiếp miễn phí</button>}
  </section>
}

function TripDetails({ trip }) {
  const p = destinations[trip.place]
  const photo = best(trip.photos)
  return <div className="jp-panel">
    <div className="jp-row"><b>Vé {yen(trip.fare)} · Hoạt động {yen(trip.fees)}</b><strong>Tổng {yen(trip.fare+trip.fees)}</strong></div>
    <small>{date(trip.started)} · Chuyến #{trip.id}</small>
    {trip.relief && <div className="jp-notice">
      Stress lúc khởi hành {trip.relief.before}/100 · Thư giãn −{trip.relief.recovered} · Sau chuyến {trip.relief.after}/100
      {trip.stars>0 && <small>Thưởng trò đặc trưng −{trip.stars*2} Stress</small>}
      {trip.relief.bonus > 0 && <small>Đã tính thưởng lần đầu khám phá 100% địa điểm.</small>}
      {!trip.relief.eligible && <small>Cần hoàn thành ít nhất một hoạt động khám phá để giảm Stress.</small>}
    </div>}
    {trip.event && <b>{events[trip.event]}</b>}
    <p>Đã hoàn thành {trip.completed.length}/{trip.used.length} hoạt động · {trip.quests.length} nhiệm vụ mới · Chụp {trip.photos.length} ảnh</p>
    {trip.results?.map(r => <span key={r.id}>{p.activities.find(a => a.id === r.id).name} · {r.note}</span>)}
    {trip.quests.map(id => <b key={id}>✓ {p.quests.find(q => q.id === id).name}</b>)}
    <div className="jp-wrap">{trip.gifts.map(id => <span key={id}><Art icon={getGift(id).icon} size={24}/> {getGift(id).name}</span>)}</div>
    {trip.stamp && <b>Đã đóng tem {p.name} vào hộ chiếu!</b>}
    {trip.badges.map(name => <b key={name}>★ {name}</b>)}
    {photo && <><Photo photo={photo}/><b>Ảnh đẹp nhất · {photo.score} điểm · {photo.stars} sao</b></>}
  </div>
}

export function Summary({ travel, action }) {
  const world = useContext(WorldContext)
  const trip = travel.history[0]
  const p = destinations[trip.place]
  const close = () => action({ type: 'close', trip: trip.id })
  return <>
    <h2>Kết thúc chuyến đi · {p.name} · {percent(travel,p)}% khám phá</h2>
    <TripDetails trip={trip} />
    <Postcard trip={trip} action={action}/>
    <div className="jp-row"><button onClick={close}>Về bản đồ</button>
      {world ? <button className="jp-primary" onClick={()=>world.returnFromTrip(close)}>Trở về phòng trọ</button>
        : <Link className="jp-primary" to="/game/home" onClick={close}>Trở về phòng trọ</Link>}</div>
  </>
}

export default function Journal({ travel, action }) {
  const [tab, select] = useState(0)
  return <>
    <div className="jp-wrap">{['Hộ chiếu','Album','Quà & ẩm thực','Thành tựu','Lịch sử'].map((name,i) =>
      <button key={i} aria-pressed={tab===i} onClick={() => select(i)}>{name}</button>)}</div>
    {tab === 0 && <Passport travel={travel}/>}
    {tab === 1 && <Album travel={travel} action={action}/>}
    {tab === 2 && <>
      <h2>Ẩm thực · {travel.foods.length} món</h2>
      <div className="jp-wrap">{travel.foods.map(f => <span key={f.name}><Art icon={f.name.startsWith('Takoyaki') ? 'tako':'plate'} /> {destinations[f.place].name} · {f.name}</span>)}</div>
      <h2>Đồ lưu niệm · {travel.gifts.length}/{gifts.length}</h2>
      <div className="jp-grid">{gifts.map(g => <section key={g.id} className="jp-panel" data-owned={travel.gifts.includes(g.id)}>
        <Art icon={g.icon} size={48}/><b>{g.name}</b>
        <small>{destinations[g.place].name} · {slots[g.slot]}</small>
        <p>{g.source}{g.price ? ' · '+yen(g.price) : ''}</p>
        {travel.gifts.includes(g.id) && <DisplayButton item={g}/>}
      </section>)}</div>
    </>}
    {tab === 3 && <section className="jp-panel">
      <h2>{travel.achievements.length} huy hiệu · {travel.found} vật đã tìm · {travel.photos} lần chụp</h2>
      {[...awards, ...available.map(p => [p.title,'Khám phá 100% '+p.name])].map(([name,goal]) =>
        <div className="jp-line" key={name}><div><b>{name}</b><small>{goal}</small></div>{travel.achievements.includes(name) ? '★ Đã đạt' : '○'}</div>)}
    </section>}
    {tab === 4 && <>
      <h2>{travel.history.length} chuyến · Đã chi {yen(travel.spent)}</h2>
      {travel.history.map(t => <details key={t.id} className="jp-panel"><summary>{destinations[t.place].name} · {date(t.ended)} · {yen(t.fare+t.fees)}</summary>
        <TripDetails trip={t}/>{t.sent && <Postcard trip={t}/>}</details>)}
    </>}
  </>
}
