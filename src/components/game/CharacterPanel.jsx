import { Activity, BatteryCharging, BriefcaseBusiness, HeartPulse, Languages, MapPin, Smile, Users } from 'lucide-react'
import { japan } from '../../../shared/data/countries.js'
import { jobs } from '../../../shared/data/initialState.js'
import { useGameStore } from '../../stores/gameStore.js'
import Card from '../ui/Card.jsx'
import StatBar from '../ui/StatBar.jsx'
import CharacterAvatar from './CharacterAvatar.jsx'

const statLabels = {
  health: 'Sức khỏe', energy: 'Năng lượng', happiness: 'Hạnh phúc', stress: 'Căng thẳng',
  language: 'Tiếng Nhật', jobSkill: 'Kỹ năng nghề', familyRelationship: 'Quan hệ gia đình',
}

const stats = [
  ['health', HeartPulse, 'mint'], ['energy', BatteryCharging, 'gold'],
  ['happiness', Smile, 'pink'], ['stress', Activity, 'red'],
  ['language', Languages, 'blue'], ['jobSkill', BriefcaseBusiness, 'purple'],
  ['familyRelationship', Users, 'mint'],
]

export default function CharacterPanel() {
  const { player, stats: values, jobId } = useGameStore((state) => state.game)
  const job = jobs.find(({ id }) => id === jobId)

  return (
    <aside className="character-panel" aria-label="Nhân vật">
      <Card className="character-card">
        <div className="character-banner">
          <CharacterAvatar avatarId={player.avatarId} />
        </div>
        <div className="character-info">
          <h2>{player.name}</h2>
          <p>{player.age} tuổi · {job.title}</p>
          <p className="location"><MapPin size={14} /> {japan.city}, {japan.name}</p>
        </div>
        <div className="stats">
          <h3>Chỉ số nhân vật</h3>
          {stats.map(([key, Icon, tone]) => <StatBar key={key} title={statLabels[key]} icon={Icon} value={values[key]} tone={tone} />)}
        </div>
      </Card>
    </aside>
  )
}
