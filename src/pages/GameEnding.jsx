import { ArrowRight, Flag } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import CharacterAvatar from '../components/game/CharacterAvatar.jsx'
import { events } from '../../shared/data/events.js'
import { goals, jobs } from '../../shared/data/initialState.js'
import { useGameStore } from '../stores/gameStore.js'
import { yen } from '../utils/format.js'

export default function GameEnding() {
  const game = useGameStore((state) => state.game)
  if (!game) return <Navigate to="/menu" replace />
  if (!game.ending) return <Navigate to="/game" replace />
  const { ending, player, finance, stats } = game
  const goal = goals.find(({ id }) => id === game.goalId)
  const job = jobs.find(({ id }) => id === game.jobId)
  const results = [
    ['Tuần đã tổng kết', game.settledWeek], ['Tiền tích lũy', yen(finance.money)], ['Nợ còn lại', yen(finance.debt)],
    ['Tiền gửi về gia đình', yen(finance.remitted)], ['Nghề nghiệp', job.title], ['Lần tăng ca', game.totalOvertime],
    ['Tiếng Nhật', stats.language + '/100'], ['Kỹ năng nghề', stats.jobSkill + '/100'],
    ['Sức khỏe', stats.health + '/100'], ['Hạnh phúc', stats.happiness + '/100'],
  ]
  return (
    <main className="wrap narrow page">
      <div className="module-heading"><span className="module-icon"><Flag size={24} /></span><div><h1>{ending.title}</h1><p>Tổng kết hành trình của {player.name}</p></div></div>
      <Card className="save-card"><CharacterAvatar avatarId={player.avatarId} /><div><h2>{goal.title}</h2><p>{ending.achieved ? 'Đã đạt mục tiêu cá nhân.' : 'Chưa đạt mục tiêu cá nhân.'}</p></div></Card>
      <Card><dl className="result-grid">{results.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></Card>
      {game.eventHistory.length > 0 && <Card><h2>Sự kiện đáng nhớ</h2><ul className="plain-list">{game.eventHistory.map((event) => <li key={event.week}>Tuần {event.week} · {events[event.id].title} · {event.choice}</li>)}</ul></Card>}
      <Button to="/menu">Về menu <ArrowRight size={17} /></Button>
    </main>
  )
}
