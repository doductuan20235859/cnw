import { History } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore.js'
import Card from '../ui/Card.jsx'

export default function GameLog() {
  const logs = useGameStore((state) => state.game.logs)
  return (
    <Card className="game-log" aria-label="Nhật ký hoạt động">
      <div className="section-title"><h2><History size={19} /> Nhật ký hoạt động</h2></div>
      <ol aria-live="polite">
        {logs.slice(0, 6).map(({ week, text }, index) => <li key={index}><span>Tuần {week}</span>{text}</li>)}
      </ol>
    </Card>
  )
}
