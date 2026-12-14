import { duration } from '../../../shared/features/journey/sleep.js'
import { LateWarning } from './Routine.jsx'
import { useEffect, useState } from 'react'
import { ArrowRight, BookOpen, BriefcaseBusiness, HeartPulse, House, Landmark, MapPin, ShoppingBag, Utensils } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore.js'
import { foodHealth } from '../../../shared/features/home/homeRules.js'
import { foods, yen } from '../../../shared/features/job/lotusRules.js'
import { reserve, services, weekly } from '../../../shared/features/journey/rules.js'
import { checkActivity } from './paths.js'
import { district, places } from '../../../shared/features/journey/district.js'

const groups = {
  'Tất cả':MapPin, 'Gần nhà':House, 'Ăn uống':Utensils, 'Mua sắm':ShoppingBag, 'Sức khỏe':HeartPulse,
  'Học tập':BookOpen, 'Công việc':BriefcaseBusiness, 'Tài chính':Landmark,
}

export function Destinations({place,go}) {
  const [filter,select] = useState('Tất cả')
  return <div className="atlas">
    <div className="atlas-tabs">
      {Object.entries(groups).map(([group,Icon])=><button key={group}
        aria-pressed={filter===group} onClick={()=>select(group)}><Icon size={16}/>{group}</button>)}
    </div>
    <p><MapPin size={16}/> {places[place]} · Chọn nơi đến để tự đi. Không tốn tiền hay lượt.</p>
    <div className="map-picks">
      {Object.entries(district).filter(([,site])=>filter==='Tất cả'||site.group===filter)
        .map(([id,site])=><button key={id} disabled={id===place} onClick={()=>go(id)}>
          <b>{String(site.number).padStart(2,'0')}</b>
          <span>{site.name}<small>{id===place?'Bạn đang ở đây':site.button}</small></span>
          {id!==place && <ArrowRight size={17}/>}
        </button>)}
    </div>
  </div>
}

export function ConfirmAction({id,act}) {
  const s = useGameStore()
  const [now,tick] = useState(Date.now)
  const wait = id==='bath' && s.run.bath>now
  useEffect(()=>{
    if (!wait) return
    const interval = setInterval(()=>tick(Date.now()),1000)
    return ()=>clearInterval(interval)
  },[wait])
  const food = id.startsWith('food:') && foods[Number(id.slice(5))]
  const [name,price,hp,relief,turns] = food
    ? [food.name,food.price,foodHealth(food.health,s.home),food.stressRecovery || 0,0]
    : services[id]
  const minutes=food?duration.food:duration[id]
  const error = checkActivity(s,id,now)
  const gain = Math.min(hp,100-s.farm.health)
  return <div className="map-picks">
    <strong>{places[s.run.place]} · {name}</strong>
    {food && <img className="atlas-meal" src={'/assets/'+food.image} alt=""/>}
    <p>{food && (s.run.place==='supermarket'?'Thanh toán rồi ăn gần cửa ra · ':'Ăn ngay tại chỗ · ')}{minutes?minutes+' phút':turns+' lượt'}{weekly.includes(id) && ' · Một lần mỗi tuần'}</p>
    <p>{gain>0 && '+'}{gain} HP · −{Math.min(s.stress,relief)} Stress</p>
    {['clinic','pharmacy'].includes(id) && <p>{s.run.sleep?.ill?'Hồi phục khỏi bệnh thiếu ngủ.':id==='pharmacy'?'Chỉ dùng gói hồi phục khi nhân vật bị ốm.':'Khám và hồi phục sức khỏe.'}</p>}
    <LateWarning run={s.run} turns={turns} minutes={minutes}/>
    <p>Chi phí {yen(price)} · Còn {yen(s.farm.money-price)}</p>
    {s.run.challenge && <small>Sau khi giữ tiền trọ còn {yen(s.farm.money-price-reserve(s))}</small>}
    <button disabled={!!error} onClick={()=>act(id,name)}>
      {error || (food?'Thanh toán và ăn':'Xác nhận')+' · '+yen(price)}
    </button>
  </div>
}
