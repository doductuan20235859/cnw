import { Bell } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import ModuleHeading from '../../components/game/ModuleHeading.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import { events } from '../../../shared/data/events.js'
import { useGameStore } from '../../stores/gameStore.js'
import { signedYen } from '../../utils/format.js'

const labels = { happiness: 'hạnh phúc', language: 'tiếng Nhật', energy: 'năng lượng', familyRelationship: 'quan hệ gia đình', stress: 'căng thẳng', jobSkill: 'kỹ năng nghề', health: 'sức khỏe' }

export default function EventPage() {
  const game = useGameStore((state) => state.game)
  const resolve = useGameStore((state) => state.resolveEvent)
  const busy = useGameStore((state) => state.busy)
  const navigate = useNavigate()
  const current = events[game.pendingEvent]

  async function choose(index) {
    const week = game.week
    if (!await resolve(index)) return
    const updated = useGameStore.getState().game
    if (updated.phase === 'ENDED') navigate('/ending')
    else if (updated.week > week) navigate('/game')
  }

  return (
    <div className="module-page">
      <ModuleHeading icon={Bell} title="Sự kiện" description="Những tình huống phát sinh trong hành trình của bạn." />
      {current ? <Card className="event-card">
        <span className="tag">Tuần {game.week}</span>
        <h2>{current.title}</h2><p>{current.text}</p>
        <div className="choices">{current.choices.map((choice, index) => {
          const error = game.finance.money + choice.money < 0 ? 'Không đủ tiền' : game.stats.energy + (choice.stats.energy ?? 0) < 0 ? 'Không đủ năng lượng' : ''
          const effects = Object.entries(choice.stats).map(([key, delta]) => (delta > 0 ? '+' : '−') + Math.abs(delta) + ' ' + labels[key])
          if (choice.money) effects.unshift(signedYen(choice.money))
          return <div className="event-choice" key={choice.label}>
            <span><strong>{choice.label}</strong><small>{error || effects.join(' · ') || 'Không tốn tiền'}</small></span>
            <Button onClick={() => choose(index)} disabled={busy || Boolean(error)}>Chọn</Button>
          </div>
        })}</div>
      </Card> : <Card><h2>Không có sự kiện đang chờ</h2><p>Sự kiện có thể xuất hiện khi bạn tổng kết tuần.</p></Card>}
      {game.eventHistory.length > 0 && <Card><h2>Sự kiện đã xử lý</h2><ul className="plain-list">
        {[...game.eventHistory].reverse().map((entry) => <li key={entry.week}>Tuần {entry.week} · {events[entry.id].title} · {entry.choice}</li>)}
      </ul></Card>}
    </div>
  )
}
