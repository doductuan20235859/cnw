import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

export default function Risk({quote, health, stress, cancel, confirm}) {
  const ref = useRef(null)
  useEffect(()=>{
    const dialog = ref.current
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  return <dialog ref={ref} className="bank-dialog" onCancel={cancel} aria-labelledby="risk-title">
    <div className="journey">
      <h2 id="risk-title">Cảnh báo trước ca</h2>
      <strong className="jr-warn">{health===quote.cost
        ? 'Ca này sẽ làm bạn còn 0 HP và kết thúc hành trình.'
        : 'Nếu Stress chạm 100 lần thứ hai, hành trình sẽ kết thúc.'}</strong>
      <p>HP {health} → {health-quote.cost} · Stress {stress} → {quote.low}{quote.low!==quote.risk?'–'+quote.risk:''}</p>
      <Link className="lotus-button lotus-start" to="/game/home">Về nghỉ</Link>
      <div className="jr-row"><button onClick={cancel}>Hủy</button><button onClick={confirm}>Vẫn làm việc</button></div>
    </div>
  </dialog>
}
