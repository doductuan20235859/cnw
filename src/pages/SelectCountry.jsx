import { ArrowRight, MapPin } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import SetupSteps from '../components/game/SetupSteps.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import { japan } from '../../shared/data/countries.js'
import { useGameStore } from '../stores/gameStore.js'

export default function SelectCountry() {
  const goalId = useGameStore((state) => state.draft.goalId)
  const setDraft = useGameStore((state) => state.setDraft)
  if (!goalId) return <Navigate to="/select-goal" replace />
  return (
    <main className="wrap narrow page">
      <SetupSteps current={2} />
      <h1>Chọn điểm đến</h1>
      <p>Chiến dịch demo diễn ra tại Nhật Bản.</p>
      <Card className="country-card">
        <img src={japan.image} alt="Một khu phố với mái ngói và cửa hàng Nhật Bản" />
        <div>
          <h2><MapPin size={21} /> {japan.city}, {japan.name}</h2>
          <p>Bạn vừa đến Osaka. Hãy chọn công việc đầu tiên và chuẩn bị cho tuần làm việc mới.</p>
        </div>
      </Card>
      <div className="button-row"><Button to="/select-goal" variant="secondary">Quay lại</Button><Button to="/select-job" onClick={() => setDraft({ countryId: japan.id })}>Chọn Nhật Bản <ArrowRight size={17} /></Button></div>
    </main>
  )
}
