import { duration } from '../../../shared/features/journey/sleep.js'
import { WorldContext } from '../world/context.js'
import { useContext, useEffect, useState } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useGameStore } from '../../stores/gameStore.js'
import BankHistory from '../bank/BankHistory.jsx'
import { yen } from '../../../shared/features/job/lotusRules.js'
import { localServices, reserve, service, services, target } from '../../../shared/features/journey/rules.js'
import { Shift } from './Work.jsx'
import './journey.css'

export function Schedule({readOnly=false}) {
  const s = useGameStore()
  const {run:r, bank, farm} = s
  const locked = r.shift || s.travel.active || r.closing || r.ending
  const behind = Math.max(0,(r.week-1)*10000-bank.paid)
  return <section className="journey calendar">
    <div className="jr-row"><strong>{r.challenge?'Thử thách':'Tự do'} · Tuần {r.week}</strong>
      <b>{r.left}/20 lượt {s.travel.active && '· đã giữ 2'}</b>
      <span>Đa nghề {Math.min(3,r.good.length)}/3</span>
      {r.challenge && !locked && !readOnly && <button onClick={()=>{if(window.confirm('Bỏ '+r.left+' lượt và thu tiền trọ ngay?')) s.journey('end',r.seq)}}>Kết tuần sớm</button>}
    </div>
    {r.challenge && <>
      <div className="jr-row"><span>Trọ {yen(reserve(s))}</span>
        <span>Sau tiền trọ {yen(farm.money-reserve(s))}</span>
        <span>{bank.debt ? 'Nợ '+yen(bank.debt)+' · hạn tuần 50' : 'Đã tất toán'}</span>
      </div>
      {!!bank.debt && <small>Cần trả thêm {yen(target(s))} để theo kịp kế hoạch tuần này. {behind>0 && 'Chậm '+yen(behind)+' từ tuần trước.'}</small>}
      {!!bank.debt && r.week >=40 && <b className="jr-warn">Còn {51-r.week} tuần gồm tuần này để tất toán.</b>}
      {!!r.due && <b className="jr-warn">Trọ còn thiếu {yen(r.due)}. Hãy trả bù ở Ngân hàng trước lần thu tiếp theo.</b>}
      {!!r.strikes && <b className="jr-warn">Đã quá tải một lần. Chạm 100 Stress lần nữa trong tuần sẽ thua.</b>}
      {r.strikes>0 && s.stress===99 && s.stressState.consecutiveStudyCount>=3 && <strong className="jr-warn">Vượt qua một bài mới sẽ tăng Stress từ 99 lên 100 và kết thúc hành trình. Hãy nghỉ trước khi thi.</strong>}
      {farm.health<20 && <b className="jr-warn">Còn {farm.health} HP · Ăn hoặc nghỉ khẩn cấp trước khi làm.</b>}
    </>}
  </section>
}

const advice = {
  'Kiệt sức':'Nghỉ khẩn cấp khi còn dưới 20 HP.',
  'Quá tải kéo dài':'Sau lần quá tải đầu tiên, hãy ngủ bù hoặc tắm suối nóng trước khi nhận ca.',
  'Mất chỗ ở':'Giữ lại 2.000 ¥ mỗi tuần và ưu tiên bù tiền trọ cũ.',
  'Quá hạn khoản vay':'Dành 10.000 ¥ mỗi tuần để trả nợ trước khi mua sắm.',
}

export function PlayArea() {
  const s = useGameStore()
  const {run:r, bank, farm, home} = s
  const {pathname} = useLocation()
  const end = r.ending
  if (end) return <>
    <section className="journey lotus-card">
      <small>Hành trình kết thúc · Tuần {r.week}</small><h1>{end.reason}</h1>
      <p>{end.label} · HP {end.hp} → {farm.health} · Stress {end.stress} → {s.stress} · {yen(end.money)} → {yen(farm.money)}</p>
      {!!end.missing && <strong>Thiếu {yen(end.missing)}</strong>}
      <p>{advice[end.reason]}</p>
      <Link to="/new" className="lotus-button lotus-start">Tạo hành trình mới</Link>
    </section>
    <BankHistory bank={bank} farm={farm} home={home} initialFilter="all"/>
  </>
  if (r.closing) {
    const entries = bank.transactions.slice(0,bank.transactions.length-r.start)
    const net = entries.reduce((n,t)=>n+(['debt','family'].includes(t.type)?0:t.amount),0)
    const paid = entries.reduce((n,t)=>n-(t.type==='debt'?t.amount:0),0)
    const final = r.week===50 && bank.debt>0
    return <section className="journey lotus-card">
      <h1>Chốt tuần {r.week}</h1>
      {r.receipt && <p>Ca gần nhất · {r.receipt.name} · +{yen(r.receipt.wage)} {r.receipt.bonus && ' · Thưởng 1.000 ¥'}</p>}
      <p>Thu nhập sau chi phí {yen(net)} · Đã trả nợ {yen(paid)}</p>
      <p>Đã thu trọ {yen(entries.reduce((n,t)=>t.type==='rent'?n-t.amount:n,0))} · Còn thiếu {yen(r.due)} · Số dư {yen(farm.money)}</p>
      {final && <><h2>Hạn trả nợ cuối cùng</h2><p>Dư nợ {yen(bank.debt)} · Thiếu {yen(Math.max(0,bank.debt-farm.money))}</p>
        {farm.money>0 && <button onClick={()=>s.confirmPayment({type:'debt',amount:Math.min(bank.debt,farm.money),revision:bank.transactions.length,balance:farm.money})}>Trả tối đa</button>}
        {farm.money<bank.debt && <strong className="jr-warn">Không đủ để tất toán. Kết tuần sẽ kết thúc hành trình.</strong>}</>}
      <button disabled={final && farm.money>0} onClick={()=>s.journey('next',r.seq)}>{final?'Xác nhận kết thúc':'Sang tuần tiếp theo'}</button>
      <BankHistory bank={bank} farm={farm} home={home} initialFilter="all"/>
    </section>
  }
  if (r.shift) return <Shift/>
  if (s.travel.active && pathname!=='/game/travel') return <Navigate to="/game/travel" replace/>
  return <>
    {pathname==='/game/bank' && r.due>0 && <section className="journey lotus-card">
      <button disabled={!farm.money} onClick={()=>s.journey('service',r.seq,{id:'rent'})}>Trả bù tiền trọ · {yen(Math.min(farm.money,r.due))}</button></section>}
    {pathname==='/game/home' && <Living/>}
    <Outlet/>
  </>
}

function Living() {
  const world = useContext(WorldContext)
  const s = useGameStore()
  const [now,tick] = useState(Date.now)
  useEffect(()=>{
    if (s.run.bath<=Date.now()) return
    const timer = setInterval(()=>{tick(Date.now());if(Date.now()>=s.run.bath)clearInterval(timer)},1000)
    return ()=>clearInterval(timer)
  },[s.run.bath])
  return <section className="journey lotus-card">
    <h2>Sinh hoạt</h2>
    <div className="jr-grid">{Object.entries(services).map(([id,[name,price,hp,relief,turns]])=>{
      if (Object.hasOwn(localServices,id)) return null
      if (!world && ['read','pharmacy'].includes(id)) return null
      if (world && ['clinic','pharmacy','bath'].includes(id)) return <button key={id} onClick={()=>world.go(id)}>
        <strong>Đến {id==='pharmacy'?'hiệu thuốc':name.toLowerCase()}</strong><small>{yen(price)} · +{hp} HP · −{relief} Stress</small>Đến nơi mới xác nhận
      </button>
      if (world && id==='walk') return <button key={id} onClick={()=>world.go('park')}>
        <strong>Đến công viên</strong><small>Qua ngõ dân cư · Miễn phí</small>Đến nơi mới chọn Đi bộ
      </button>
      const {error} = service(s,id,now,true)
      const gain = Math.min(100-s.farm.health,hp)
      return <button key={id} disabled={!!error} onClick={()=>world && id==='read' ? world.studyAtHome() : world && ['night','meal','sleep','cook'].includes(id) ? world.act(id,name) : s.journey('service',s.run.seq,{id})}>
        <strong>{name}</strong><small>{gain>0?'+':''}{gain} HP · −{Math.min(s.stress,relief)} Stress</small>
        <small>{yen(price)} · {duration[id]?duration[id]+' phút':turns+' lượt'}</small>
        {error || (s.run.challenge && 'Sau trọ '+yen(s.farm.money-price-reserve(s)))}
      </button>
    })}</div>
  </section>
}
