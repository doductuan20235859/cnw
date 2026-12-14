import { Zap } from 'lucide-react'
import { actions } from '../../../shared/data/actions.js'
import { actionError } from '../../../shared/engine/actionSystem.js'
import { useGameStore } from '../../stores/gameStore.js'
import { signedYen } from '../../utils/format.js'
import Button from '../ui/Button.jsx'
import Card from '../ui/Card.jsx'

const labels = { health: 'sức khỏe', energy: 'năng lượng', happiness: 'hạnh phúc', stress: 'căng thẳng', language: 'tiếng Nhật', jobSkill: 'kỹ năng nghề', familyRelationship: 'quan hệ gia đình' }

export default function ActionCard({ id, icon: Icon }) {
  const action = actions[id]
  const game = useGameStore((state) => state.game)
  const execute = useGameStore((state) => state.executeAction)
  const busy = useGameStore((state) => state.busy)
  const error = actionError(game, id)
  const used = game.uses[id] ?? 0
  return (
    <Card as="article" className="action-card">
      <div className="section-title">
        <h2>{action.image ? <img className="item-icon" src={action.image} alt="" /> : Icon && <Icon size={22} />} {action.title}</h2>
        <span className="tag"><Zap size={13} /> {action.ap} AP</span>
      </div>
      <p>{action.description}</p>
      <ul className="effects">
        {action.money && <li>{signedYen(action.money)}</li>}
        {Object.entries(action.stats ?? {}).map(([key, delta]) => <li key={key}>{delta > 0 ? '+' : '−'}{Math.abs(delta)} {labels[key]}</li>)}
      </ul>
      <div className="action-footer">
        <span className="muted">{error || used + '/' + action.limit + ' lần trong tuần'}</span>
        <Button disabled={busy || Boolean(error)} onClick={() => execute(id)}>{action.recovery ? 'Mua' : 'Thực hiện'}</Button>
      </div>
    </Card>
  )
}
