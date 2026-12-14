import { useEffect, useState } from 'react'
import { Brain, Info } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore.js'
import { formatFactor, getStressEffects } from '../../../shared/features/stress/stressRules.js'
import { stressConfig } from '../../../shared/features/stress/stressConfig.js'
import './stress.css'

export function StressMeter() {
  const stress = useGameStore(s => s.stress)
  const { isOverloaded, consecutiveWorkCount, workCountForDebtPressure, consecutiveStudyCount } = useGameStore(s => s.stressState)
  const debt = useGameStore(s => s.bank?.debt)
  const [open, setOpen] = useState(false)
  const level = getStressEffects(stress)
  return <div className="stress-meter" style={{ '--stress-color': level.color }} data-open={open}>
    <button type="button" aria-describedby="stress-tip" aria-expanded={open} onClick={() => setOpen(!open)}
      onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
      <span className="lotus-stat-icon"><Brain size={20}/></span>
      <span className="stress-label">Stress <Info size={13}/><strong>{stress} <small>/ {stressConfig.max}</small></strong></span>
      <span className="stress-state">{isOverloaded ? 'Quá tải' : level.name}</span>
      <span className="stress-track"><i style={{ width: stress + '%' }}/></span>
    </button>
    <div id="stress-tip" role="tooltip">
      <b>{stress}/100 · {isOverloaded ? 'Quá tải' : level.name}</b>
      {isOverloaded ? <span>Tạm khóa lao động đến khi Stress dưới {stressConfig.unlockBelow}.</span> :
        <span>Tiền công {formatFactor(level.pay)} · Tốc độ căn lực {formatFactor(level.speed)} · Tốn thêm {level.extraHp} HP/lượt</span>}
      <span>Từ lần nghỉ gần nhất · {consecutiveWorkCount} ca làm,  {consecutiveStudyCount} bài học mới.</span>
      {!!debt && <span>Còn {stressConfig.debtInterval - workCountForDebtPressure} ca đến kỳ tính áp lực nợ.</span>}
      <span>Nghỉ ở phòng trọ, gọi về nhà hoặc ăn món giảm Stress để thư giãn.</span>
    </div>
  </div>
}

export function StressNotice() {
  const notice = useGameStore(s => s.stressNotice)
  const clear = useGameStore(s => s.clearStressNotice)
  useEffect(() => {
    if (!notice) return
    const handle = setTimeout(clear, 3400)
    return () => clearTimeout(handle)
  }, [notice, clear])
  if (!notice) return null
  return <div role="status" className="stress-notice" data-rising={notice.delta > 0}>
    <Brain size={20}/>
    <div><b>{notice.delta > 0 ? '+' : '−'}{Math.abs(notice.delta)} Stress{notice.status && ' · '+notice.status}</b>
      <span>{notice.reasons.join(' · ')}</span>
    </div>
  </div>
}
