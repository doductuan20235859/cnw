import { useState } from 'react'
import { BookOpen, House, MapPin, Sprout } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore.js'
import { yen } from '../../../shared/features/job/lotusRules.js'
import { journeyComplete, stages } from '../../../shared/features/bank/bankRules.js'
import { decisions } from '../../../shared/features/journey/future.js'
import { art } from './useMotion.js'

const steps={
  goal:['Điều bạn muốn giữ nhất','Gần gũi gia đình','Tiến xa trong nghề'],
  skill:['Buổi định hướng ở lớp','Học cách đào tạo đồng nghiệp','Học quản lý đơn hàng'],
  family:['Ngồi lại với gia đình','Cùng mở tiệm nhỏ','Dành tiền cho việc học'],
}
const routes={return:'Về nước lập nghiệp',stay:'Ở lại phát triển nghề'}

function Chapter({ route, plan }) {
  const home=route==='return'
  return <>
    <h3>{routes[route]}</h3>
    <p>{home
      ? plan.family==='shop'?'Bạn và bố mẹ kéo cửa tiệm lên từ sáng sớm. Tấm biển đầu tiên do cả nhà cùng sơn.':'Bạn trở về mở một lớp thực hành nghề. Bàn ăn của gia đình trở thành bàn soạn giáo án mỗi tối.'
      : plan.family==='shop'?'Bạn nhận việc ở Osaka, còn bố mẹ trông tiệm ở quê. Tối thứ Bảy, cả nhà gọi video để chọn lô hàng mới.':'Bạn ở lại Osaka theo học nghiệp vụ. Mỗi tháng, cả nhà lại khoe với nhau một điều vừa học được.'}</p>
    <p>{plan.skill==='train'
      ? home?'Bạn chỉ từng thao tác cho nhóm học việc đầu tiên.':'Bạn phụ trách nhóm nhân viên mới, bắt đầu bằng vài câu tiếng Nhật đơn giản.'
      : home?'Cuốn sổ theo dõi hàng hóa ở Osaka giúp bạn tự quản lý chi phí ngay từ ngày đầu.':'Bạn phụ trách lịch nhận hàng và phân ca cho cả đội.'}</p>
    <p>{plan.goal==='roots'
      ? home?'Điều tuyệt nhất là được ăn cơm cùng gia đình mỗi ngày.':'Bạn giữ một lời hẹn với mẹ, mỗi năm về nhà vào mùa gặt.'
      : home?'Thử thách tiếp theo là tự gây dựng một đội ngũ tại quê nhà.':'Bạn bắt đầu chuẩn bị cho kỳ thi chuyên môn tiếp theo.'}</p>
  </>
}

export default function Future({ visit, close }) {
  const { run, bank, future, pending, syncError }=useGameStore()
  const [route,choose]=useState('')
  const plan=run.future??{}
  const end=plan.ending
  const ready=journeyComplete(bank)
  const here=run.place??'room'
  if (end) return <section className="life-page osaka-final">
    <img src={end.route==='return'?'/assets/bank/family-6.png':art.street} alt={routes[end.route]}/>
    <strong>Tuần {end.week} · {end.date}</strong>
    <Chapter route={end.route} plan={plan}/>
    <p className="life-quote">Đã gửi {yen(end.sent)} · {end.kana} Kana {end.mentor?'· Người hướng dẫn ở kho':''}</p>
    <button className="life-main" onClick={close}>Tiếp tục chơi tự do</button>
    <button onClick={()=>visit('journal')}>← Nhật ký</button>
  </section>
  if (route) return <section className="life-page osaka-final">
    <Chapter route={route} plan={plan}/>
    <p className="life-quote">Lưu một kết cục duy nhất trong ô này. Bạn vẫn có thể tiếp tục chơi tự do trên bản đồ Osaka và đọc lại trong nhật ký.</p>
    <button className="life-main" disabled={!!pending} onClick={()=>future('ending',run.seq,route)}>Xác nhận kết cục</button>
    <button disabled={!!pending} onClick={()=>choose('')}>Xem lại lựa chọn</button>
    {syncError && <p role="alert">{syncError}</p>}
  </section>
  return <section className="life-page osaka-future">
    <strong><Sprout/> Kế hoạch sau khi hoàn thành hành trình</strong>
    <p>Bạn có thể đổi dự định cho đến khi xác nhận kết cục.</p>
    {Object.entries(steps).map(([key,[title,...labels]],i)=>{
      const {place,options}=decisions[key]
      if (i && !plan.goal) return null
      return <div key={key} className="osaka-step">
        <b>{i+1}. {title}</b>
        {place && place!==here ? <>
          {plan[key] && <span>{labels[options.indexOf(plan[key])]}</span>}
          <button disabled={!!pending} onClick={()=>visit('future',place)}><MapPin/> {place==='room'?'Về phòng bàn với gia đình':'Đến lớp định hướng'}</button>
        </> : options.map((id,j)=><button key={id} aria-pressed={id===plan[key]} disabled={!!pending || id===plan[key]}
          onClick={()=>future(key,run.seq,id)}>{labels[j]}</button>)}
      </div>
    })}
    <strong><BookOpen/> Hai hướng đi</strong>
    <p>Về Việt Nam để tự lập nghiệp hoặc ở lại Osaka để phát triển nghề. Hoàn thành ba lựa chọn, trả hết nợ và gửi {yen(stages.at(-1).amount)} về nhà để mở kết cục.</p>
    <progress aria-label="Mục tiêu gửi tiền" value={bank.sent} max={stages.at(-1).amount}/>
    <small>Đã gửi {yen(bank.sent)} · Còn nợ {yen(bank.debt)}</small>
    {ready && plan.goal && plan.family && plan.skill && (here==='room'
      ? Object.entries(routes).map(([id,name])=><button key={id} disabled={!!pending} onClick={()=>choose(id)}>Xem trước · {name}</button>)
      : <button onClick={()=>visit('future','room')}><House/> Về phòng chọn kết cục</button>)}
    {syncError && <p role="alert">{syncError}</p>}
    <button onClick={()=>visit('journal')}>← Nhật ký</button>
  </section>
}
