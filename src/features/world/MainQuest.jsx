import { Check, Flag, ArrowRight, Award } from 'lucide-react'
import { yen } from '../../../shared/features/job/lotusRules.js'
import './mainQuest.css'

export function QuestButton({quest,open}) {
  const {active,completed,chapters}=quest
  return <button className="mission-open" onClick={open} aria-label="Nhiệm vụ chính">
    {active?<Flag/>:<Award/>}
    <span>Nhiệm vụ chính · {completed}/{chapters.length}
      <small>{active?.title ?? 'Đã hoàn thành'}</small>
    </span>
  </button>
}

export function QuestLog({quest,follow,pending}) {
  const {active,completed,chapters}=quest
  const progress=active?.progress
  return <section className="mission-log">
    <header><strong>Hành trình Osaka</strong><b>{completed}/{chapters.length}</b></header>
    <progress aria-label="Nhiệm vụ hoàn thành" value={completed} max={chapters.length}/>
    <div className="mission-current">
      <small>{active?'ĐANG THEO DÕI':'KỶ NIỆM OSAKA'}</small>
      <h2>{active?.title ?? 'Hành trình trọn vẹn'}</h2>
      <p>{active?.detail ?? 'Bạn đã hoàn thành tất cả nhiệm vụ chính. Bạn có thể đọc lại đoạn kết hoặc tiếp tục khám phá khu phố.'}</p>
      {progress && <div>
        <b>{yen(progress.value)} / {yen(progress.max)}</b>
        <progress aria-label={active.title} value={progress.value} max={progress.max}/>
      </div>}
      <button disabled={pending} onClick={()=>follow(active?.action ?? 'plan')}>
        {active?.button ?? 'Xem lại kết cục'} <ArrowRight size={17}/>
      </button>
      {active?.action==='bank' && <button disabled={pending} onClick={()=>follow('work')}>Tìm ca làm việc</button>}
    </div>
    <ol>{chapters.map((c,i)=><li key={c.id} data-done={c.done} aria-current={c===active?'step':undefined}>
      <span>{c.done?<Check size={16} aria-label="Đã hoàn thành"/>:i+1}</span>
      {c.title}
    </li>)}</ol>
    <small>Tiến độ tự cập nhật theo từng ô lưu. Bạn có thể làm trước các mục tiêu đã mở.</small>
  </section>
}
