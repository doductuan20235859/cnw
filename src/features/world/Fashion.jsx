import { useLayoutEffect, useRef, useState } from 'react'
import { Check, RotateCw, Shirt, ShoppingBag } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore.js'
import { yen } from '../../../shared/features/job/lotusRules.js'
import { clothes, outfitFor, starter } from '../../../shared/features/journey/fashion.js'
import { reserve } from '../../../shared/features/journey/rules.js'
import { WeatherLabel } from './Climate.jsx'
import { duration } from '../../../shared/features/journey/sleep.js'
import { LateWarning } from './Routine.jsx'
import { paint } from './sprite.js'

function Mirror({ avatar, top, bottom }) {
  const canvas=useRef(null)
  const [angle,rotate]=useState(0)
  useLayoutEffect(()=>{
    paint(canvas.current.getContext('2d'),avatar,'idle',['front','right','back','left'][angle],1,{top,bottom})
  },[avatar,top,bottom,angle])
  return <button className="osaka-mirror" onClick={()=>rotate((angle+1)%4)} aria-label="Xoay nhân vật">
    <canvas width="24" height="40" ref={canvas}/><RotateCw size={16}/>
  </button>
}

export default function Fashion({ shop, today, visit, avatar, furniture, act }) {
  const s=useGameStore()
  const { run, farm, pending, fashion }=s
  const outfit=run.wardrobe??starter
  const ideal=outfitFor(today)
  const best=outfitFor(today,outfit.owned)
  const [pick,select]=useState(shop ? (ideal.top==='basic'?'knit':ideal.top) : outfit.top)
  const [confirm,ask]=useState(false)
  const [status,say]=useState('')
  const item=clothes[pick]
  const preview={...outfit,[item.slot]:pick}
  const owns=outfit.owned.includes(pick)
  const wearing=outfit[item.slot]===pick
  const canSuggest=best.top!==outfit.top || best.bottom!==outfit.bottom
  function tryOn(id) {
    select(id)
    ask(false)
    say('')
  }
  async function apply(action) {
    const ok=await fashion(action,run.seq,action==='suggest'?'today':pick)
    ask(false)
    if (!ok) return say('Chưa lưu được. Kiểm tra số dư và trạng thái đồng bộ.')
    if (action==='suggest') select(best.top)
    say('Đã thay trang phục.')
  }
  return <section className="osaka-shop">
    <header><span><WeatherLabel sky={today.sky}/> · {today.temperature}°C</span><b>{yen(farm.money)}</b></header>
    <div className="osaka-fit">
      <Mirror avatar={avatar} top={preview.top} bottom={preview.bottom}/>
      <div>
        <b>{item.name}</b>
        <small>{item.min} đến {item.max}°C · {ideal[item.slot]===pick?'Hợp thời tiết':wearing?'Đang mặc':'Đang thử'}</small>
        {confirm ? <>
          <small>Đến quầy thanh toán · {duration.shopping} phút · Còn {yen(farm.money-item.price)}</small>
          <LateWarning run={run} minutes={duration.shopping}/>
          {farm.money-item.price<reserve(s) && <small className="jr-warn">Sẽ thiếu tiền trọ tuần này.</small>}
          <button className="buy" disabled={!!pending} onClick={()=>act('outfit:'+pick,'Thanh toán · '+item.name)}>Xác nhận mua và mặc</button>
          <button disabled={!!pending} onClick={()=>ask(false)}>Hủy</button>
        </> : <button className="buy" disabled={!!pending || wearing || (!owns && farm.money<item.price)}
          onClick={()=>owns?apply('wear'):ask(true)}>
          {wearing?'Đang mặc':owns?'Mặc ngay':farm.money<item.price?'Thiếu tiền':'Mua · '+yen(item.price)}
        </button>}
      </div>
    </div>
    {status && <p role="status">{status}</p>}
    {s.syncError && <small role="alert">{s.syncError}</small>}
    <p>Gợi ý · {clothes[ideal.top].name} + {clothes[ideal.bottom].name}</p>
    <div className="osaka-tabs">
      {['top','bottom'].map(slot=><button key={slot} disabled={!!pending} aria-pressed={item.slot===slot}
        onClick={()=>tryOn(shop && ideal[slot]!==starter[slot]?ideal[slot]:outfit[slot])}>{slot==='top'?'Áo':'Quần'}</button>)}
    </div>
    <div className="osaka-rack">
      {Object.entries(clothes).filter(([id,c])=>c.slot===item.slot && (shop || outfit.owned.includes(id))).map(([id,c])=>
        <button key={id} aria-pressed={id===pick} disabled={!!pending} onClick={()=>tryOn(id)}>
          <i style={{background:c.colors?.at(-1) ?? (id==='basic'?'#ebc192':'#454355')}}/>
          <span>{c.name}<small>{outfit[c.slot]===id?'Đang mặc':outfit.owned.includes(id)?'Đã có':yen(c.price)}</small></span>
          {id===pick && <Check size={15}/>}
        </button>)}
    </div>
    <div className="life-links">
      {canSuggest && <button disabled={!!pending} onClick={()=>apply('suggest')}><Shirt/> Phối từ đồ đã có</button>}
      {shop ? <button disabled={!!pending} onClick={()=>visit('closet','room')}>Về tủ đồ</button>
        : <button disabled={!!pending} onClick={()=>visit('boutique')}><ShoppingBag/> Tiệm thời trang</button>}
      {!shop && <button onClick={furniture}>Nội thất đã có</button>}
    </div>
    <small>Thử và thay đồ miễn phí. Trang phục chỉ đổi diện mạo.</small>
  </section>
}
