import { useEffect, useState } from 'react'
import { stressConfig } from '../../../shared/features/stress/stressConfig.js'
import { remaining } from '../../../shared/features/stress/stressRules.js'
import { useGameStore } from '../../stores/gameStore.js'
import { Award, BookOpen, Camera, House, Languages, Mail, MapPin, Phone, Sparkles } from 'lucide-react'
import { conversations, festivals, goodLoads, themeFor, weekendChoice, weekendOpen } from '../../../shared/features/journey/life.js'
import { hasRepairs } from '../../../shared/features/bank/bankRules.js'
import { places } from '../../../shared/features/journey/district.js'
import FamilyLetter from '../bank/FamilyLetter.jsx'
import Practice from './Practice.jsx'
import { Album, Weekend } from './Riverside.jsx'
import './districtLife.css'

export function LocalLife({ place, run, visit }) {
  if (place==='room') return <button onClick={()=>visit('journal')}><BookOpen/> Nhật ký</button>
  if (place==='river') return <button onClick={()=>visit('weekend','river')}><Sparkles/> Hội cuối tuần</button>
  if (place==='classroom') return <button onClick={()=>visit('practice',place)}><BookOpen/> Ôn hội thoại</button>
  if (conversations.some(c=>c.place===place)) return <>
    <button onClick={()=>visit('practice',place)}><Languages/> Luyện hội thoại</button>
    {place==='depot' && goodLoads(run)>=2 &&
      <button onClick={()=>visit('mentor',place)}><Award/> {run.life?.mentor?'Huy hiệu kho':'Hướng dẫn người mới'}</button>}
  </>
}

export function DiaryLink({ run, visit }) {
  const ready=weekendOpen(run) && !weekendChoice(run)
  return <div className="life-links">
    <button onClick={()=>visit('journal')}><BookOpen/> Nhật ký</button>
    <button className={ready?'life-main':''} onClick={()=>visit('weekend')}><Sparkles/>
      {ready?festivals[themeFor(run.week)].title:'Hội cuối tuần'}
    </button>
  </div>
}

function Journal({ run, bank, visit }) {
  const { life={} }=run
  const learned=conversations.filter(c=>life.phrases?.[c.id]==='learned')
  return <>
    <button onClick={()=>visit('missions')}><BookOpen/> Nhiệm vụ chính <small>Hành trình Osaka</small></button>
    <strong><Languages/> Tiếng Nhật thực hành · {learned.length}/{conversations.length}</strong>
    <div className="life-grid">
      {['depot','store','station'].map(place=><button key={place} onClick={()=>visit('practice',place)}>
        <MapPin/> {places[place]} <small>{learned.filter(c=>c.place===place).length}/2</small>
      </button>)}
      <button onClick={()=>visit('practice','classroom')}><BookOpen/> Lớp ôn hội thoại</button>
    </div>
    <strong><House/> Chuyện trong tuần</strong>
    <button onClick={()=>visit('future')}><BookOpen/> Ngã rẽ tương lai
      <small>{run.future?.ending?'Đọc lại kết cục':bank.sent>=2000000?'Đã đạt mốc':'Lập kế hoạch'}</small>
    </button>
    <button onClick={()=>visit('boutique')}><MapPin/> Tiệm thời trang <small>Namba</small></button>
    <button onClick={()=>visit('mentor')}><Award/> {life.mentor?'Huy hiệu người hướng dẫn':'Hướng dẫn người mới'}
      <small>{goodLoads(run)}/2 ca tốt</small></button>
    <button onClick={()=>visit('weekend')}><Sparkles/> {festivals[themeFor(run.week)].title}
      <small>{weekendChoice(run)?'Đã chọn':weekendOpen(run)?'Đang mở':'4 lượt cuối'}</small></button>
    <button onClick={()=>visit('album')}><Camera/> Album bên sông
      <small>{Object.keys(life.photos ?? {}).length}/{festivals.length} ảnh</small></button>
    <button onClick={()=>visit('family')}><Mail/> Thư nhà
      <small>{hasRepairs(bank.sent)?'Mái ngói mới':'Tiến độ sửa nhà'}</small></button>
  </>
}

function Mentor({ visit }) {
  const { run, districtLife, pending }=useGameStore()
  const mentor=run.life?.mentor
  const count=goodLoads(run)
  if (mentor) return <>
    <div className="life-badge"><Award size={52}/><strong>Người hướng dẫn · Kho Osaka</strong></div>
    <p className="life-quote">Bạn cùng ca · {mentor==='labels'?'“Từ hôm bạn chỉ cách đọc nhãn, mình chưa đặt nhầm kiện dễ vỡ nào cả!”'
      :'“Nhờ bạn chỉ cách xếp kiện nặng xuống dưới mà mình đã tự xếp được cả xe rồi!”'}</p>
    <p>Huy hiệu đã lưu trong nhật ký.</p>
  </>
  return <>
    <strong><Award/> Ca bốc vác đạt từ 4/5 · {count}/2</strong>
    {count<2 ? <p>Hoàn thành thêm {2-count} ca chính thức, mỗi ca trả lời đủ 5 câu và đúng ít nhất 4 câu. Có thể tích lũy qua nhiều tuần.</p>
      : <p className="life-quote">Trưởng ca · “Bạn làm tốt lắm. Hôm nay có bạn mới vào kho, giúp mình chỉ bạn ấy cách xếp kiện nhé!”</p>}
    {count===2 && run.place==='depot' ? <>
      <p>“Lần đầu mình đứng máy xếp. Mình nên kiểm tra gì trước?”</p>
      <button disabled={!!pending} onClick={()=>districtLife('mentor',run.seq,'labels')}>Chỉ cách đọc nhãn dễ vỡ</button>
      <button disabled={!!pending} onClick={()=>districtLife('mentor',run.seq,'weight')}>Làm mẫu xếp kiện nặng ở dưới</button>
    </> : <button onClick={()=>visit(count<2?'load':'mentor','depot')}>Đến kho bốc vác</button>}
  </>
}

function FamilyCall({ act }) {
  const { stress, stressState, pending }=useGameStore()
  const [now,tick]=useState(Date.now)
  const wait=remaining(stressState.lastFamilyCallAt,stressConfig.cooldown.call,now)
  useEffect(()=>{
    if (!wait) return
    const timer=setTimeout(()=>tick(Date.now()),1000)
    return ()=>clearTimeout(timer)
  },[wait])
  return <button disabled={!stress || !!wait || !!pending} onClick={()=>act('call','Gọi về nhà')}>
    <Phone/> Gọi về nhà {wait ? '· Chờ '+Math.floor(wait/60)+':'+String(wait%60).padStart(2,'0') : !stress?'· Stress đã về 0':''}
  </button>
}

export default function DistrictLife({ page, visit, avatar, act }) {
  const { run, bank, syncError }=useGameStore()
  return <section className="life-page">
    {page==='journal' && <Journal run={run} bank={bank} visit={visit}/>}
    {page==='practice' && <Practice visit={visit}/>}
    {page==='mentor' && <Mentor visit={visit}/>}
    {page==='weekend' && <Weekend visit={visit} avatar={avatar}/>}
    {page==='album' && <Album visit={visit} avatar={avatar}/>}
    {page==='family' && <>
      <FamilyLetter sent={bank.sent}/>
      {run.place==='room' ? <FamilyCall act={act}/>
        : <button onClick={()=>visit('family','room')}><House/> Về phòng gọi điện</button>}
    </>}
    {syncError && <p role="alert">{syncError}</p>}
    {page!=='journal' && <button className="life-back" onClick={()=>visit('journal')}>← Nhật ký</button>}
  </section>
}
