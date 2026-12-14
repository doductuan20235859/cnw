import { lateStress, passesBedtime } from '../../../shared/features/journey/sleep.js'
import { goodLoads, weekendChoice } from '../../../shared/features/journey/life.js'
import { DepotHelp, ShiftReturn } from '../world/FirstShift.jsx'
import { WorldContext } from '../world/context.js'
import { workplaces, places } from '../../../shared/features/journey/district.js'
import { useContext, lazy, Suspense, useEffect, useEffectEvent, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useGameStore } from '../../stores/gameStore.js'
import { averageHarvest, yen } from '../../../shared/features/job/lotusRules.js'
import { getStressEffects, restRelief } from '../../../shared/features/stress/stressRules.js'
import Risk from './Risk.jsx'
import { jobs, quote } from '../../../shared/features/journey/rules.js'
import { answer, tasks } from '../../../shared/features/journey/tasks.js'
import JobScene from './JobScene.jsx'

const LotusWork = lazy(()=>import('../job/LotusWork.jsx'))

function Clock({deadline}) {
  const [duration] = useState(()=>Math.max(0,deadline-Date.now()))
  return <div className="jr-clock" style={{animationDuration:duration+'ms'}}/>
}

export function Shift({trial,exit}) {
  const s = useGameStore()
  const [practice,set] = useState(trial)
  const shift = practice || s.run.shift
  const {id,index,feedback,deadline,score} = shift
  const task = shift.tasks[index]
  function act(type,choice) {
    if (!practice) return s.journey(type,s.run.seq,{choice})
    if (type==='answer') set(answer(shift,choice,Date.now()))
    if (type==='continue') set({...shift,index:index+1,feedback:null,deadline:Date.now()+4000})
    if (type==='submit') exit()
  }
  const section = useRef(null)
  useEffect(()=>{
    const panel = section.current.closest('.map-panel')
    if (panel) {
      if (index===0) panel.scrollTop = 0
      return
    }
    const bounds = section.current.getBoundingClientRect()
    if (bounds.top<0 || bounds.bottom>window.innerHeight) section.current.scrollIntoView({block:'start'})
  },[index])
  const keyboard = useEffectEvent(event=>{
    if(event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      event.target.closest?.('input, select, textarea, [contenteditable]')) return
    const option=Number(event.key)-1
    if(!feedback && task.options[option]) {
      event.preventDefault()
      act('answer',option)
    } else if(feedback && event.code==='Space' && !event.target.closest?.('button,a')) {
      event.preventDefault()
      act(index<4?'continue':'submit')
    }
  })
  useEffect(()=>{
    const handler = event=>keyboard(event)
    window.addEventListener('keydown',handler)
    return ()=>window.removeEventListener('keydown',handler)
  },[])
  const timeout = useEffectEvent(()=>act('answer',-1))
  useEffect(()=>{
    if (id!=='factory' || feedback) return
    const timer = setTimeout(()=>timeout(),Math.max(0,deadline-Date.now())+5)
    return ()=>clearTimeout(timer)
  },[deadline,feedback,id])
  const complete = index===4 && feedback
  return <section ref={section} className="journey lotus-card job-shift">
    <header className="jr-row">
      <div><small>{practice?'Tập thử · không tính lượt':'Ca làm việc'} · {index+1}/5 · Đúng {score}</small>
        <h1>{jobs[id][0]}</h1></div>
      {!complete && <button className="job-exit" onClick={()=>{
        if(practice || window.confirm('Câu chưa làm tính sai. Ca vẫn tốn đủ sức và lượt.')) act('submit')
      }}>{practice?'Thoát tập thử':'Nộp sớm'}</button>}
    </header>
    <p>{jobs[id][6]}</p>
    {id==='load' && index===0 && s.run.firstShift?.accepted && <DepotHelp/>}
    <JobScene shift={shift} key={index}/>
    {id==='factory' && !feedback && <Clock key={deadline} deadline={deadline}/>}
    <div><h2>{task.title}</h2>{task.detail && <p>{task.detail}</p>}</div>
    <div className={'job-actions job-'+id}>{task.options.map((name,j)=>
      <button key={j} disabled={!!feedback} aria-label={name} aria-keyshortcuts={String(j+1)}
        data-outcome={feedback ? task.valid[j]?'right':shift.choice===j?'wrong':'other' : undefined}
        onClick={()=>act('answer',j)}><kbd>{j+1}</kbd><span>{name}</span></button>)}</div>
    {feedback ? <>
      <b role="status">{feedback}</b>
      <button onClick={()=>act(complete?'submit':'continue')}>{complete?practice?'Kết thúc tập thử':'Nhận lương':'Tiếp tục'}</button>
    </> : <small>Chọn nút hoặc nhấn phím 1–{task.options.length} để thực hiện.</small>}
  </section>
}

export default function Work() {
  const s = useGameStore()
  const world = useContext(WorldContext)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [rush,toggle] = useState(params.get('rush')==='1')
  function priority([id]) {
    return world?.place===workplaces[id] ? (id===params.get('job') ? 2 : 1) : 0
  }
  const [trial,train] = useState(null)
  const [pending,warn] = useState(null)
  const [lotus,open] = useState(false)
  function practice(id) {
    train({id,tasks:tasks(id,s.study),index:0,score:0,deadline:Date.now()+4000})
  }
  const board = useRef(null)
  // The same map dialog survives a shift. Bring the receipt back into view.
  useEffect(()=>{
    const panel = board.current?.closest('.map-panel')
    if (panel) panel.scrollTop = 0
  },[trial,lotus])
  const r = s.run.receipt
  if (trial) return <Shift trial={trial} exit={()=>train(null)}/>
  if (lotus) return <>
    <section className="journey calendar"><button onClick={()=>open(false)}>← Bảng việc làm</button>
      {rush && <b>Ca gấp · +25% lương · thêm 4 HP và 6 Stress</b>}</section>
    <Suspense fallback={<p>Đang mở ruộng…</p>}><LotusWork rush={rush}/></Suspense>
  </>
  return <section className="journey" ref={board}>
    <h1>Bảng việc làm</h1>
    {passesBedtime(s.run,1) && <p className="jr-warn">Làm hết ca tối sẽ qua 23 giờ · +{lateStress} Stress{s.run.sleep?.late || s.run.sleep?.ill?' · Nguy cơ mất 8 HP':''}</p>}
    {pending && <Risk quote={quote(s,pending,rush)} health={s.farm.health} stress={s.stress}
      cancel={()=>warn(null)} confirm={()=>s.journey('start',s.run.seq,{id:pending,rush,confirmed:true})}/>}
    {r && <p className="calendar" role="status">{r.name} · {r.name.startsWith('Đào')?'':r.score+'/5 · '}+{yen(r.wage)} · −{r.hp} HP · {r.delta>=0?'+':''}{r.delta} Stress {r.bonus && ' · Thưởng đa nghề +1.000 ¥'}</p>}
    {world?.place==='depot' && <ShiftReturn story={s.run.firstShift} home={world.storyHome} practice={()=>practice('load')}/>}
    {world?.place==='depot' && <>
      {weekendChoice(s.run)==='rush' && <small>Cuối tuần này bạn đã chọn ca gấp. Hẹn gặp hàng xóm ở hội tuần sau.</small>}
      {goodLoads(s.run)===2 ? <button className="life-offer" onClick={()=>world.visitLife('mentor','depot')}>
        {s.run.life?.mentor?'Xem huy hiệu người hướng dẫn':'Trưởng ca mời bạn hướng dẫn người mới →'}
      </button> : <small>Hướng dẫn người mới · {goodLoads(s.run)}/2 ca bốc vác đạt từ 4/5 và làm đủ 5 câu.</small>}
    </>}
    <p>Ca tốt ở 3 nghề trong tuần được 1.000 ¥ và giảm 3 Stress. Cần đúng 4/5 hoặc đào củ nguyên vẹn trở lên.</p>
    <label><input type="checkbox" checked={rush} onChange={e=>toggle(e.target.checked)}/> Ca gấp · +25% lương · thêm 4 HP và 6 Stress</label>
    <div className="jr-grid">{Object.entries(jobs).sort((a,b)=>priority(b)-priority(a)).map(([id,[name,min,base,rate,,,hint]])=>{
      const site = workplaces[id]
      const away = world && site!==world.place
      const q = quote(s,id,rush)
      const field = id==='lotus'
      const rested = getStressEffects(s.stress-restRelief(s.home))
      const after = (base+rate*Object.keys(s.study.mastered).length)*rested.pay*(rush?1.25:1)
      return <article className="lotus-card" key={id}>
        <small>{min} Kana · {s.run.good.includes(id)?'✓ Đã đạt':'1 lượt'}</small>
        <h2>{name}</h2><p>{hint}</p>
        <b>{yen(Math.round(q.pay*(field ? .24 : .5)))} – {yen(Math.round(q.pay*(field?15:1.2)))}</b>
        {field ? <small>Đào bình thường · TB {yen(Math.round(averageHarvest(q.pay)))} · sau nghỉ {yen(Math.round(averageHarvest(after)))}</small>
          : <small>Lương 4/5 · {yen(Math.round(q.pay))} · sau nghỉ {yen(Math.round(after))}</small>}
        <span>−{q.cost} HP · Stress {s.stress} → {q.low}{q.low!==q.risk?'–'+q.risk:''}</span>
        {q.danger && <strong className="jr-warn">{q.cost===s.farm.health?'Còn 0 HP, sẽ thua!':'Nguy cơ quá tải lần hai!'}</strong>}
        <div className="jr-row">
          <button disabled={!field && !!q.error} onClick={()=>{
            if (away) return world.go(site,()=>navigate('/game/job?job='+id+'&rush='+Number(rush),{replace:true}))
            if (field) return open(true)
            if (q.danger) return warn(id)
            s.journey('start',s.run.seq,{id,rush})
          }}>{!field && q.error || (away?'Tới '+places[site]:field?'Vào ruộng':'Nhận ca')}</button>
          {!field && <button onClick={()=>practice(id)}>Tập thử</button>}
          {(q.error || q.danger) && <Link to="/game/home">Về nghỉ</Link>}
        </div>
      </article>
    })}</div>
  </section>
}
