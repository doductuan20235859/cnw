import { useState } from 'react'
import { Cloud, CloudRain, Snowflake, Sun, Shirt, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react'
import { dayInfo, epoch } from '../../../shared/features/journey/calendar.js'
import { clothes, outfitFor } from '../../../shared/features/journey/fashion.js'
import './seasons.css'

const skies={sun:['Trời nắng',Sun],rain:['Mưa',CloudRain],cloud:['Nhiều mây',Cloud],snow:['Tuyết nhẹ',Snowflake]}
const skyName=sky=>skies[sky][0]
export function WeatherLabel({ sky }) {
  return <><Sky sky={sky}/> {skyName(sky)}</>
}

export function Sky({ sky, size=18 }) {
  const Icon=skies[sky][1]
  return <Icon size={size} aria-label={skyName(sky)}/>
}

export function WeatherLayer({ scene, sky, season }) {
  const room=scene==='room'
  if (!room && !['alley','park','street','shrine','river','field','market'].includes(scene)) return null
  return <div className="osaka-air" data-room={room} data-sky={sky} data-season={season} aria-hidden="true"/>
}

function Month({ today }) {
  const [offset,move]=useState(0)
  const base=Date.UTC(today.year,today.month-1+offset,1)
  const month=new Date(base)
  const first=(base-epoch)/86400000
  const days=new Date(Date.UTC(today.year,today.month+offset,0)).getUTCDate()
  return <div className="osaka-month">
    <div>
      <button aria-label="Tháng trước" disabled={first<=0} onClick={()=>move(offset-1)}><ChevronLeft/></button>
      <button onClick={()=>move(0)} title="Trở lại hôm nay">Tháng {month.getUTCMonth()+1} · {month.getUTCFullYear()}</button>
      <button aria-label="Tháng sau" onClick={()=>move(offset+1)}><ChevronRight/></button>
    </div>
    <div className="osaka-dates">
      {['T2','T3','T4','T5','T6','T7','CN'].map(d=><b key={d}>{d}</b>)}
      {Array.from({length:days},(_,i)=><span key={i} style={i===0?{gridColumnStart:(month.getUTCDay()+6)%7+1}:undefined}
        data-now={first+i===today.day} data-before={first+i<0}>{i+1}</span>)}
    </div>
  </div>
}

export function Forecast({ today, visit }) {
  const [ahead,select]=useState(0)
  const day=ahead?dayInfo(today.day+ahead):today
  const advice=outfitFor(ahead?{...day,temperature:day.low+1}:today)
  return <section className="osaka-forecast">
    <div className="osaka-now">
      <Sky sky={day.sky} size={36}/>
      <div><b>{day.weekday} · {day.full} · Mùa {day.season.toLowerCase()}</b>
        <span>{ahead?'Tuần '+day.week:today.time+' · '+today.temperature+'°C'} · {skyName(day.sky)} · {day.low}–{day.high}°C</span>
      </div>
    </div>
    <div className="osaka-week" aria-label="Dự báo 7 ngày">
      {Array.from({length:7},(_,i)=>{
        const next=dayInfo(today.day+i)
        return <button key={i} aria-label={next.full} aria-pressed={i===ahead} onClick={()=>select(i)}>
          {i?next.weekday:'Nay'}<Sky sky={next.sky}/><b>{next.high}°</b><span>{next.low}°</span>
        </button>
      })}
    </div>
    <p>{ahead?'Gợi ý buổi sáng':'Gợi ý lúc này'} · {clothes[advice.top].name} + {clothes[advice.bottom].name}</p>
    <div className="life-links">
      <button onClick={()=>visit('closet','room')}><Shirt/> Tủ đồ</button>
      <button onClick={()=>visit('boutique','market')}><ShoppingBag/> Tiệm thời trang</button>
    </div>
    <details><summary>Xem lịch tháng</summary>
      <Month today={today}/>
      <small>Mỗi tuần có 20 lượt. Việc ngắn cộng phút, đến buổi tiếp theo sẽ trừ một lượt. Ngủ trước 23 giờ để tránh tăng Stress.</small>
    </details>
  </section>
}
