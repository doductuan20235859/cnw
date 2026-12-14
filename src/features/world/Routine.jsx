import { BedDouble, BookOpen, HeartPulse, Hospital, Pill, Utensils } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore.js'
import { checkActivity } from './paths.js'
import { duration, lateStress, passesBedtime } from '../../../shared/features/journey/sleep.js'
import { services } from '../../../shared/features/journey/rules.js'
import { yen } from '../../../shared/features/job/lotusRules.js'
import './routine.css'

export function RoutineButton({ run, today, show }) {
  const health=run.sleep
  const urgent=today.evening || health?.ill || health?.late>0
  return <button className="routine-button" data-alert={!!urgent} onClick={show}>
    {health?.ill ? <HeartPulse/> : today.evening ? <BedDouble/> : <Utensils/>}
    {health?.ill?'Đang ốm':today.evening?'Ngủ trước 23h':health?.late?'Thiếu ngủ':'Sinh hoạt'}
  </button>
}

export default function Routine({ today, act, visit, study }) {
  const s=useGameStore()
  const { run, home, farm }=s
  const { ill, late=0, rested=0 }=run.sleep??{}
  const room=(run.place??'room')==='room'
  const restError=checkActivity(s,'rest')
  const desk=home.equipped.desk?'bàn học':'bàn thấp'
  return <section className="routine-page life-page">
    <strong><HeartPulse/> {today.time} · {farm.health} HP · {s.stress} Stress</strong>
    <div className="life-quote" data-ill={!!ill}>
      <b>{ill?'Đang ốm · Thiếu ngủ':late?'Đã thức khuya một đêm':'Nhịp sinh hoạt'}</b>
      <p>{ill?'Bạn có thể đến bệnh viện, mua gói hồi phục hoặc ngủ đủ thêm '+(2-rested)+' đêm. Thức khuya khi ốm mất thêm tối đa 8 HP.':
        'Thức quá 23 giờ tăng '+lateStress+' Stress. Hai đêm liên tiếp sẽ bị ốm và mất tối đa 8 HP.'}</p>
    </div>
    {today.evening && <p className="routine-warning">Còn {today.remaining} phút đến 23 giờ. Nếu dùng hết lượt tối cho việc khác, bạn sẽ thức khuya.</p>}
    {room ? <>
      {today.evening && <button className="life-main" onClick={()=>act('night','Ngủ đến sáng')}><BedDouble/> Ngủ đến sáng · 1 lượt</button>}
      <button onClick={study}><BookOpen/> Ngồi ở {desk} · Học {duration.read} phút</button>
      <button disabled={!!checkActivity(s,'meal')} onClick={()=>act('meal','Ăn cơm tại bàn')}>
        <Utensils/> Ăn tại bàn · {checkActivity(s,'meal') || yen(services.meal[1])+' · '+duration.meal+' phút'}
      </button>
      <button disabled={!!restError} onClick={()=>act('rest','Nghỉ ngơi')}><BedDouble/> Nghỉ ngắn · {restError || '60 phút'}</button>
      {!today.evening && <small>Ngủ đêm từ {today.weekday==='CN'?'18':'19'} giờ. Nghỉ ngắn không thay thế giấc ngủ đêm.</small>}
    </> : <button className="life-main" onClick={()=>visit('routine','room')}><BedDouble/> Về phòng ăn, học và ngủ</button>}
    <strong>Chăm sóc sức khỏe</strong>
    {['clinic','pharmacy'].map(id=>{
      const [name,price]=services[id]
      return <button key={id} onClick={()=>visit('service',id)}>
        {id==='clinic'?<Hospital/>:<Pill/>} {id==='clinic'?name:'Hiệu thuốc'} <small>{yen(price)} · {duration[id]} phút</small>
      </button>
    })}
    <small>Đi đến nơi miễn phí. Chỉ trả tiền sau khi xác nhận.</small>
  </section>
}

export function LateWarning({ run, turns, minutes }) {
  return passesBedtime(run,turns,minutes) ?
    <p className="routine-warning">Hoạt động này qua 23 giờ · +{lateStress} Stress{run.sleep?.ill || run.sleep?.late?' · Có thể mất 8 HP':''}</p> : null
}
