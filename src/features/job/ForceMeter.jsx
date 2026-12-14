import { useEffect, useRef } from 'react'
import { fieldRules, qualities, qualityAt } from '../../../shared/features/job/lotusRules.js'

export default function ForceMeter({ tool, speed, onStop, onCancel }) {
  const pointer = useRef(null)
  const value = useRef(0)
  const locked = useRef(false)
  const button = useRef(null)
  useEffect(() => {
    let frame
    const start = performance.now()
    function animate(now) {
      if (locked.current) return
      const phase = (Math.max(0, now - start) * speed / fieldRules.sweepMs) % 2
      value.current = Math.round((phase <= 1 ? phase : 2 - phase) * 100)
      pointer.current.style.left = value.current + '%'
      frame = requestAnimationFrame(animate)
    }
    button.current.focus({ preventScroll: true })
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [speed])

  function stop() {
    if (locked.current) return
    locked.current = true
    onStop(value.current)
  }

  return <div className="farm-meter" onKeyDown={(event) => {
    if (event.code === 'Space' && event.target === button.current) {
      event.preventDefault()
      if (!event.repeat) stop()
    }
  }}>
    <h2>Căn lực đào</h2><p>Nhấn Space hoặc nút Đào khi con trỏ đến gần giữa thanh.</p>
    <div className="farm-track" aria-label={'Vùng hoàn hảo từ ' + (50 - tool.radius) + ' đến ' + (50 + tool.radius)}>
      {Array.from({ length: 101 }, (_, i) => <i className={qualityAt(i, tool).id} key={i} />)}
      <b ref={pointer} />
    </div>
    <div className="farm-scale"><span>0</span><strong>Hoàn hảo {50 - tool.radius}–{50 + tool.radius}</strong><span>100</span></div>
    <div className="farm-legend">{qualities.map((q) => <span key={q.id}><i className={q.id} />{q.name}</span>)}</div>
    <div className="farm-actions"><button ref={button} onClick={stop} className="lotus-button lotus-start">Đào</button><button onClick={onCancel}>Hủy lượt</button></div>
  </div>
}
