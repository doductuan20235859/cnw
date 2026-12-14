import { Camera, Clock, MapPin, Package } from 'lucide-react'
import { festivals, themeFor, weekendChoice, weekendOpen } from '../../../shared/features/journey/life.js'
import { services } from '../../../shared/features/journey/rules.js'
import { useGameStore } from '../../stores/gameStore.js'
import Actor from './Actor.jsx'
import { art } from './useMotion.js'

function Garland({ theme }) {
  return <div aria-hidden="true" className="river-line" data-theme={theme}>
    {Array.from({length:11},(_,i)=><i key={i}/>)}
  </div>
}

export function FestivalScene({ run, reduced }) {
  if (!weekendOpen(run) || weekendChoice(run)==='rush') return null
  return <>
    <Garland theme={themeFor(run.week)}/>
    <Actor avatar="neighbor" place="river" npc reduced={reduced}
      frame={{at:[36,54],pose:'wave',facing:'front'}}/>
  </>
}

function Snapshot({ week, avatar }) {
  const theme = themeFor(week)
  const event = festivals[theme]
  const outfit=useGameStore(s=>s.run.life?.photoOutfits?.[theme])
  return <figure className="river-print">
    <div className="river-image"><div className="river-scene" data-theme={theme}>
      <img src={art.river} alt={event.title+' bên bờ sông'}/>
      <Garland theme={theme}/>
      <Actor avatar="neighbor" place="river" npc reduced frame={{at:[36,54],pose:'wave'}}/>
      <Actor avatar={avatar} outfit={outfit} place="river" npc reduced frame={{at:[30,54],pose:'wave'}}/>
    </div></div>
    <figcaption><strong>Tuần {week} · {event.title}</strong>{event.caption}</figcaption>
  </figure>
}

export function Album({ avatar, visit }) {
  const photos=useGameStore(s=>s.run.life?.photos)
  const weeks=Object.values(photos ?? {}).sort((a,b)=>b-a)
  return <>
    <strong><Camera/> Ảnh bên sông · {weeks.length}/{festivals.length}</strong>
    <p>Mỗi dịp hội giữ lại tấm ảnh mới nhất của bạn với hàng xóm.</p>
    {weeks.map(week=><Snapshot key={week} week={week} avatar={avatar}/>)}
    {!weeks.length && <button onClick={()=>visit('weekend')}>Xem lịch hội cuối tuần</button>}
  </>
}

export function Weekend({ visit, avatar }) {
  const { run, stress, districtLife, pending } = useGameStore()
  const event=festivals[themeFor(run.week)]
  const choice=weekendChoice(run)
  if (choice==='rush') return <p className="life-quote">Bạn đã làm ca gấp ở kho tuần này. Hàng xóm nhắn “Tuần tới mình lại hẹn nhau bên sông nhé!”</p>
  if (choice==='river') return <><Snapshot week={run.week} avatar={avatar}/><p>Đã lưu ảnh vào nhật ký trong phòng trọ.</p></>
  return <>
    <strong><Clock/> Tuần {run.week} · {event.title}</strong>
    <p className="life-quote">Hàng xóm · “{event.invite}”</p>
    {!weekendOpen(run) ? <p>Hẹn bạn trong 4 lượt cuối tuần. Còn {run.left-4} lượt nữa sẽ khai hội.</p> : <>
      <p>Chọn đi hội hoặc nhận ca gấp bốc vác. Hoạt động nào hoàn thành trước sẽ quyết định kỷ niệm cuối tuần.</p>
      {run.place==='river' ?
        <button className="life-main" disabled={!!pending} onClick={async()=>{
          if (await districtLife('festival',run.seq,run.week)) visit('album')
        }}><Camera/> Đi hội và chụp ảnh · 1 lượt · −{Math.min(stress,services.river[3])} Stress</button>
        : <button className="life-main" onClick={()=>visit('weekend','river')}><MapPin/> Đến bờ sông</button>}
      <button disabled={!!pending} onClick={()=>visit('rush','depot')}><Package/> Xem ca gấp bốc vác</button>
      <small>Đến nơi miễn phí. Ca gấp cần xác nhận và làm đủ 5 câu. Tập thử và nộp sớm không tính là chọn ca gấp.</small>
    </>}
  </>
}
