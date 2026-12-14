import { useRef } from 'react'
import { ArrowRight, BookOpen, Hand, House, Mail, Package, Pin, Ticket, Volume2 } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore.js'
import { yen } from '../../../shared/features/job/lotusRules.js'
import { useJapaneseAudio } from '../study/hooks/useJapaneseAudio.js'
import './firstShift.css'

function Phrase() {
  const { available, speak, message } = useJapaneseAudio()
  const phrase = 'もう一度お願いします。'
  return <div className="shift-phrase">
    <strong lang="ja">{phrase}</strong>
    <span>Mō ichido onegaishimasu.</span>
    <span>Xin nhắc lại một lần nữa.</span>
    {available ? <button onClick={()=>speak({audioText:phrase},true)}><Volume2 size={16}/> Nghe lại</button>
      : <small>Thiết bị chưa có giọng đọc tiếng Nhật.</small>}
    {message && <small role="status">{message}</small>}
  </div>
}

function Example() {
  return <div className="shift-example">
    <div aria-hidden="true"><span/><span/><span/><Package/><Package/><Package/></div>
    <span>Kiện nặng rộng 3 ô cần ít nhất 3 ô ở tầng dưới. Nhớ tránh chỗ có đồ dễ vỡ.</span>
  </div>
}

export function DepotHelp() {
  return <div className="shift-help">
    <details name="depot-help"><summary>Xin nhắc lại</summary><Phrase/>
      <p>“Đo chiều rộng trước nhé. Hàng nặng để dưới, đừng đè lên đồ dễ vỡ.”</p>
    </details>
    <details name="depot-help"><summary>Xem minh họa</summary><Example/></details>
  </div>
}

export function ShiftMarker({ place, story={}, open }) {
  if (story.card) return null
  if (story.result) return <button className="map-action" onClick={open}><Ticket/> Nhận thẻ</button>
  if (story.pinned) return <button className="map-action" onClick={open}><Pin/> Ca bốc vác</button>
  if (place==='room' && story.pinned===undefined) return <button className="map-action" onClick={open}>
    <Mail/> Thư từ hàng xóm
  </button>
}

export function ShiftGoal({ open }) {
  const { run, firstShift, pending } = useGameStore()
  const { pinned, result, card } = run.firstShift ?? {}
  return <div className="shift-goal">
    <button onClick={open}>{result ? <Ticket/> : <Package/>}
      {card ? 'Xem thẻ kỷ niệm' : result ? 'Đã xong ca · Nhận thẻ' : 'Hoàn thành ca bốc vác'} <ArrowRight/>
    </button>
    {!result && <button disabled={!!pending} onClick={()=>firstShift(pinned?'hide':'pin',run.seq)}>
      {pinned?'Bỏ ghim':'Ghim'}
    </button>}
  </div>
}

export function ShiftCard({ open }) {
  return <button className="shift-wall" aria-label="Xem thẻ ca đầu tiên" onClick={open}>
    <Package aria-hidden="true"/><b>OSAKA</b>
  </button>
}

function Memory({ story, place, save, home, pending }) {
  const { tip, result:{ week, score, wage }, card } = story
  return <>
    {place==='alley' && <p>{tip==='japanese' ? '“Hôm ở kho, câu mình chỉ có giúp bạn nghe rõ hơn không?”'
      : tip==='work' ? '“Xếp hàng ở kho thế nào rồi? Mẹo của mình dùng được chứ?”'
      : '“Chào bạn, mình ở phòng bên. Nghe nói bạn vừa làm ở kho, công việc thế nào?”'}</p>}
    <div className="shift-ticket">
      <Package size={34}/><div><strong>Kho Osaka · Tuần {week}</strong>
        <span>Đúng {score}/5 · {yen(wage)}</span></div><b>22</b>
    </div>
    <p>{score>=4 ? 'Trưởng ca · “Cảm ơn bạn, hàng đã sẵn sàng để lên xe!”'
      : 'Trưởng ca · “Lần tới mình cùng tập thêm nhé. Cứ thử xếp hàng trước khi vào ca.”'}</p>
    {card ? <strong role="status">{card==='wall'?'Đã ghim lên tường phòng trọ.':'Đã cất vào sổ trong lịch tuần.'}</strong>
      : place==='room' ? <>
        <button disabled={pending} onClick={()=>save('wall')}><Pin/> Ghim lên tường</button>
        <button disabled={pending} onClick={()=>save('journal')}><BookOpen/> Cất vào sổ</button>
      </> : <button onClick={home}><House/> Về phòng nhận thẻ</button>}
  </>
}

export function FirstShift({ visit, home, close }) {
  const { run, firstShift, pending, syncError } = useGameStore()
  const story = run.firstShift ?? {}
  const { result, tip, pinned } = story
  const alley = run.place==='alley'
  const ref = useRef(null)
  async function save(action, next) {
    if (await firstShift(action,run.seq) && ref.current) next?.()
  }
  function start(destination) {
    if (story.accepted) visit(destination)
    else save('pin',()=>visit(destination))
  }
  return <section className="shift-letter" ref={ref}>
    <div className="shift-from">
      {result && !alley ? <Ticket/> : <Mail/>}
      {alley ? 'Ngõ dân cư · Hàng xóm' : result ? 'Kỷ niệm · Ca bốc vác' : 'Lời nhắn từ phòng bên'}
    </div>
    {result ? <Memory story={story} place={run.place} save={save} home={home} pending={!!pending}/> : <>
      {alley ? <>
        {!tip ? <>
          <p>“Chào bạn! Mình cũng từng làm ở kho. Bạn muốn hỏi gì trước khi đi?”</p>
          <button disabled={!!pending} onClick={()=>save('work')}>Xếp hàng thế nào cho đúng?</button>
          <button disabled={!!pending} onClick={()=>save('japanese')}>Nếu nghe chưa rõ thì nói sao?</button>
        </> : tip==='work' ? <>
          <p>“Hồi mới làm, mình cứ quên nhìn nhãn dễ vỡ. Bạn nhớ nhìn cả nhãn và chỗ trống nhé!”</p>
          <Example/>
        </> : <>
          <p>“Cứ nhờ trưởng ca nói lại nhé. Nói chậm thế này là được.”</p>
          <Phrase/>
        </>}
      </> : <>
        <p>{tip ? '“Cứ theo đường ra ga rồi rẽ vào kho. Mình vẫn ở đầu ngõ nếu bạn muốn hỏi lại nhé!”'
          : '“Kho đang cần người xếp hàng. Mình đợi ở đầu ngõ, ghé qua rồi mình chỉ đường cho nhé!”'}</p>
        <button disabled={!!pending} onClick={()=>start('alley')}><Hand/> {tip?'Gặp lại hàng xóm':'Gặp hàng xóm'}</button>
      </>}
      <button className="shift-primary" disabled={!!pending} onClick={()=>start('depot')}>
        <Package/> {run.place==='depot'?'Đến khu xếp hàng':tip?'Đến kho':'Đến thẳng kho'} <ArrowRight/>
      </button>
      <small>Đi lại và tập thử miễn phí. Làm đủ 5 câu rồi nhận lương để hoàn thành mục tiêu.</small>
      {!story.accepted && pinned!==false && <button disabled={!!pending} onClick={()=>save('hide',close)}>Để sau</button>}
    </>}
    {syncError && <small role="alert">{syncError}</small>}
  </section>
}

export function ShiftReturn({ story, home, practice }) {
  if (!story?.result || story.card) return null
  const good = story.result.score>=4
  return <div className="shift-return">
    <strong>{good?'“Cảm ơn bạn! Xe đã kịp giờ xuất kho.”':'“Bạn muốn tập xếp thêm vài kiện không?”'}</strong>
    {!good && <button onClick={practice}>Tập lại miễn phí</button>}
    <button onClick={home}>Về phòng nhận thẻ</button>
  </div>
}
