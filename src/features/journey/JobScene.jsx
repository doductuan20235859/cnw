import { useEffect, useRef, useState } from 'react'
import walkSheet from '../../../library/pulse-everyday-streets-16x16/npc/npc1_right_sheet.png'
import { paintJob } from './sceneArt.js'

const duration = { load:1400, factory:950, delivery:1750, office:1250 }

function sceneLabel(id,task,choice) {
  if(choice===-1) return 'Hết giờ · Sản phẩm chuyển sang khay loại'
  const destination = 'ABC'[choice]
  if(id==='load') return 'Chuyển kiện đến khoang '+destination
  if(id==='factory') return choice===0?'Cho sản phẩm đi tiếp':'Đưa sản phẩm vào khay loại'
  if(id==='delivery') return 'Đi tuyến '+destination+(choice===task.closed?' · Đường bị chặn':'')
  return 'Chuyển thư đến '+task.options[choice]
}

export default function JobScene({shift}) {
  const canvas = useRef(null)
  const {id,index,feedback,deadline,tasks} = shift
  const task = tasks[index]
  const expired = !!feedback && (shift.expired ?? shift.choice===-1)
  const choice = feedback ? (expired ? -1 : shift.choice) : null
  const [finished,finish] = useState(false)
  const label = feedback ? sceneLabel(id,task,choice) : task.title
  useEffect(()=>{
    const ctx = canvas.current.getContext('2d')
    if(!ctx) return
    const sprite = new Image()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const moving = !reduce && !finished
    const start = performance.now()
    const paint = (elapsed)=>{
      const t = !feedback ? 0 : moving ? Math.min(elapsed/duration[id],1) : 1
      const waiting = reduce ? 1 : Math.max(0,4-(deadline-Date.now())/1000)
      paintJob(ctx,sprite,{id,task,choice,expired,ok:!!task.valid[choice],t,waiting})
    }
    let frame
    function draw(now) {
      const elapsed = Math.max(0,now-start)
      paint(elapsed)
      if(!moving) {
        if(feedback && !finished) finish(true)
      } else if(feedback && elapsed>=duration[id]) finish(true)
      else if(feedback || (id==='factory' && Date.now()<deadline)) frame=requestAnimationFrame(draw)
    }
    sprite.onload=()=>paint(performance.now()-start)
    sprite.src=walkSheet
    draw(start)
    return ()=>{sprite.onload=null;cancelAnimationFrame(frame)}
  },[id,task,choice,expired,feedback,finished,deadline])
  return <div className="job-scene">
    <canvas ref={canvas} width="320" height="140" role="img" aria-label={label}/>
    {feedback && <div className="jr-row">
      <strong>{label}</strong>
      {!finished && <button type="button" onClick={()=>finish(true)}>Bỏ qua hoạt cảnh</button>}
    </div>}
  </div>
}
