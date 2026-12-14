import { useEffect, useState } from 'react'
import { Camera, Lightbulb } from 'lucide-react'
import { Art, Scene, Photo } from './Artwork.jsx'
import { levels, shopGift } from '../../../shared/features/travel/destinations.js'
import { cakeScore, dishes, findStars, frameAt, objects, panScore, positions, questions, ratePhoto } from '../../../shared/features/travel/games.js'

function useClock(tick) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (!tick) return
    const timer = setInterval(() => setNow(Date.now()), tick)
    return () => clearInterval(timer)
  }, [tick])
  return now
}

function SearchRound({ place, level, finish, weather }) {
  const [found, setFound] = useState([])
  const [misses, miss] = useState(0)
  const [lastMiss, setLastMiss] = useState(false)
  const [hints, setHints] = useState([])
  const [deadline] = useState(() => Date.now() + level.seconds * 1000)
  const now = useClock(200)
  const time = Math.max(0, Math.ceil((deadline - now) / 1000))
  const over = (level.seconds > 0 && !time) || found.length === level.count
  const hint = hints.at(-1)
  const items = objects.slice(0, level.count)
  const stars = findStars(found.length, level.count, hints.length, misses)
  function suggest() {
    const idx = items.findIndex(([id]) => !found.includes(id) && !hints.some(h => h.id === id))
    const i = idx >= 0 ? idx : items.findIndex(([id]) => !found.includes(id))
    setHints([...hints, { id: items[i][0], until: Date.now() + 2700 }])
  }
  return <>
    <div className="jp-row"><b>{found.length}/{level.count} vật · Sai {misses}</b>
      {level.seconds > 0 && <strong>{time} giây</strong>}
      <button disabled={over || hints.length >= 2} onClick={suggest}><Lightbulb size={15}/> Gợi ý {2-hints.length}</button>
    </div>
    <div className="jp-search" onClick={() => { if (!over) { miss(misses+1); setLastMiss(true) } }}>
      <Scene place={place} weather={weather}>{items.map(([id, name], i) => {
        const [x, y] = positions[place.id][i]
        return <button key={id} aria-label={name} className="jp-object" disabled={over || found.includes(id)}
          data-found={found.includes(id)} data-hint={hint?.id === id && hint.until > now}
          style={{ left: x+'%', top: y+'%', width: (level.count === 5 ? 6 : 4.4)+'%' }}
          onClick={e => {
            e.stopPropagation()
            if (!level.seconds || Date.now() < deadline) {
              setFound(prev => prev.includes(id) ? prev : [...prev, id])
              setLastMiss(false)
            }
          }}>
          <Art icon={id} size="100%" />
        </button>
      })}</Scene>
    </div>
    <div className="jp-wrap">{items.map(([icon, name]) =>
      <span key={icon} data-done={found.includes(icon)}><Art icon={icon} size={24}/> {name}</span>)}</div>
    <p role="status" key={misses} className="jp-hint">{over ? 'Hết lượt · ' + stars + ' sao' :
      lastMiss ? 'Chưa đúng chỗ rồi. Thử nhìn kỹ hơn nhé!' : 'Tìm và chạm vào các vật trong tranh.'}</p>
    <button className="jp-primary" onClick={() => finish({ found: found.length, total: level.count, hints: hints.length, misses })}>
      {over ? 'Ghi kết quả' : 'Dừng tìm'} · {stars} sao
    </button>
  </>
}

function HiddenObject(props) {
  const [level, select] = useState(null)
  if (level) return <SearchRound {...props} level={level} />
  return <>
    <p>Chọn mức độ. Tìm ít nhất 60% để nhận 1 sao, tìm đủ để nhận 2 sao. Muốn đạt 3 sao, hãy tìm đủ với tối đa 2 lần sai và không dùng gợi ý.</p>
    {props.place.id === 'kyoto' && <b>Nhiệm vụ phố cổ cần tìm ít nhất 8 vật trong một lượt.</b>}
    {levels.map(l => <button key={l.name} onClick={() => select(l)}>{l.name} · {l.count} vật · {l.seconds ? l.seconds+' giây' : 'Thư thả'}</button>)}
  </>
}

function PhotoHunt({ place, activity, finish, weather }) {
  const [frame, setFrame] = useState(() => frameAt(27, 50, 1.2))
  const [shots, setShots] = useState([])
  const [pick, select] = useState(0)
  const now = useClock(shots.length < 3 ? 80 : 0)
  const phase = now / 1250
  const zoom = 60 / frame.width
  const { light } = ratePhoto(activity.target, frame, phase)
  function aim(e) {
    const r = e.currentTarget.getBoundingClientRect()
    setFrame(frameAt(100 * (e.clientX-r.left)/r.width, 100 * (e.clientY-r.top)/r.height, zoom))
  }
  function snap() {
    const photo = { scene: place.scene, weather, name: activity.name, frame, phase, time: Date.now(), ...ratePhoto(activity.target, frame, phase) }
    const next = [...shots, photo]
    setShots(next)
    select(next.findIndex(s => s.score === Math.max(...next.map(s => s.score))))
  }
  const best = shots[pick]
  return <>
    <p>Kéo tâm khung đến chủ thể, chỉnh zoom để lấy trọn cảnh và chờ ánh sáng đẹp. Có 3 lần chụp, chọn một ảnh để lưu.</p>
    <div className="jp-view" role="application" aria-label="Khung ngắm, dùng các phím mũi tên để di chuyển" tabIndex={0}
      onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); aim(e) }}
      onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) aim(e) }}
      onKeyDown={e => {
        const shift = { ArrowLeft: [-2,0], ArrowRight: [2,0], ArrowUp: [0,-2], ArrowDown: [0,2] }[e.key]
        if (shift) { e.preventDefault(); setFrame(prev => frameAt(prev.x+shift[0], prev.y+shift[1], zoom)) }
      }}>
      <Scene place={place} light={light} weather={weather}>
        <div className="jp-focus" style={{ width: frame.width+'%', left: frame.x+'%', top: frame.y+'%' }}><i>＋</i></div>
      </Scene>
    </div>
    <div className="jp-row">
      <label>Zoom ×{zoom.toFixed(2)} <input aria-label="Zoom" type="range" min=".75" max="2.5" step=".05" value={zoom}
        onChange={e => setFrame(frameAt(frame.x, frame.y, Number(e.target.value)))} /></label>
      <small>{light >= .96 ? 'Ánh sáng đẹp' : 'Ánh sáng yếu'}</small>
      <button className="jp-primary" disabled={shots.length >= 3} onClick={snap}><Camera size={17} /> Chụp · {3-shots.length}</button>
    </div>
    {best && <>
      <div className="jp-shots">{shots.map((shot,i) => <button key={i} aria-pressed={pick===i} onClick={() => select(i)}>
        <Photo photo={shot}/>{shot.score} điểm · {shot.stars} sao</button>)}</div>
      <small>{['Chủ thể','Bố cục','Zoom','Ánh sáng','Thời điểm'].map((s,i) => s+' '+best.parts[i]).join(' · ')}</small>
      <button className="jp-primary" onClick={() => finish({ shots, pick })}>Lưu ảnh {pick+1} · {best.score} điểm</button>
      <small>Album chỉ thay ảnh cùng điều kiện khi điểm mới cao hơn. Cần từ 50 điểm để ảnh được tính cho nhiệm vụ.</small>
    </>}
  </>
}

function Takoyaki({ finish }) {
  const [cakes, set] = useState(() => Array.from({ length: 6 }, () => ({})))
  const [step, top] = useState(0)
  const ready = cakes.every(c => c.score !== undefined)
  const now = useClock(ready ? 0 : 100)
  function cook(i) {
    const t = Date.now()
    set(previous => previous.map((c,n) => {
      if (i !== n || c.score !== undefined) return c
      if (!c.batter) return { batter: true }
      if (!c.start) return { ...c, start: t }
      if (c.flip || t-c.start >= 8000) return { score: cakeScore((c.flip || t) - c.start, t-(c.flip || t)) }
      return { ...c, flip: t }
    }))
  }
  return <>
    <p>Chạm từng ô để đổ bột rồi thêm bạch tuộc. Lật và lấy bánh khi mỗi mặt chín 4–6 giây. Từ 8 giây bánh sẽ cháy!</p>
    <div className="jp-pan">{cakes.map((c,i) => {
      const sec = Math.max(0, (now - (c.flip || c.start || now))/1000)
      const done = c.score !== undefined
      const state = done ? ({0:'Sống',10:'Cháy',50:'Thường',80:'Ngon',100:'Hoàn hảo'})[c.score] :
        !c.batter ? 'Đổ bột' : !c.start ? 'Thêm nhân' : sec >= 8 ? 'Cháy' : c.flip ? 'Lấy bánh' : 'Lật bánh'
      const heat = done ? (c.score === 10 ? 8 : c.score ? 5 : 1) : sec
      return <button key={i} disabled={done} onClick={() => cook(i)} data-ready={sec>=4 && sec<=6}>
        <span className="jp-pan-hole"><i data-heat={heat>=8?'burn':heat>=3?'gold':c.batter || done?'raw':'empty'}>
          {c.start && !c.flip && '◆'}{done && step>0 && '〰'}{done && step>1 && '✧'}</i></span>
        {state}<small>{done ? c.score+' đ' : c.start ? sec.toFixed(1)+' s' : 'Ô '+(i+1)}</small>
      </button>
    })}</div>
    {ready && <button className="jp-primary" onClick={() => step < 2 ? top(step+1) : finish({ cakes })}>
      {['Rưới sốt','Rắc topping','Thưởng thức · '+panScore(cakes)+' điểm'][step]}
    </button>}
  </>
}

function Quiz({ place, activity, finish }) {
  const rounds = questions[activity.id] ?? [['Chủ quán mời bạn gọi món đặc sản. Hãy chọn đúng tên món.', ...dishes[place.id]]]
  const [idx, setIdx] = useState(0)
  const [order] = useState(() => rounds.map(() => Math.floor(Math.random()*3)))
  const [hint, reveal] = useState(false)
  const [wrong, retry] = useState(false)
  const [prompt, kana, roman, correct, ...others] = rounds[idx]
  const cards = [...others]
  cards.splice(order[idx], 0, correct)
  const karuta = activity.id === 'karuta'
  function answer(value) {
    if (value !== correct) return retry(true)
    if (idx === rounds.length-1) return finish({ solved: true })
    retry(false)
    reveal(false)
    setIdx(idx+1)
  }
  return <>
    <div className="jp-talk"><img src="/assets/linh.png" alt="" width="52" /><div><b>{idx+1}/{rounds.length} · {prompt}</b>
      {!karuta && <h2>{kana}</h2>}</div></div>
    <div className="jp-shots">{cards.map(s => <button key={s} onClick={() => answer(s)}>{s}</button>)}</div>
    {wrong && <p role="status">Chưa đúng. Hãy thử lại hoặc xem gợi ý.</p>}
    <button onClick={() => reveal(true)}>{hint ? roman+' · '+correct : 'Gợi ý Romaji'}</button>
  </>
}

const games = { find: HiddenObject, photo: PhotoHunt, cook: Takoyaki, quiz: Quiz, meal: Quiz }
export default function Minigame({ place, activity, finish, weather }) {
  const Game = games[activity.kind]
  if (Game) return <Game place={place} activity={activity} finish={finish} weather={weather} />
  const gift = shopGift(place)
  return <><Art icon={gift.icon} size={90} /><h2>{gift.name}</h2>
    <p>Món quà này có thể trưng bày trong phòng trọ.</p>
    <button className="jp-primary" onClick={() => finish({ gift: gift.id })}>Gói quà mang về</button></>
}
