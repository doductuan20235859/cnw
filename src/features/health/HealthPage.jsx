import { Bed, Dumbbell, HeartPulse, Stethoscope } from 'lucide-react'
import ActionCard from '../../components/game/ActionCard.jsx'
import ModuleHeading from '../../components/game/ModuleHeading.jsx'

export default function HealthPage() {
  return (
    <div className="module-page">
      <ModuleHeading icon={HeartPulse} title="Sinh hoạt" description="Nghỉ ngơi và chăm sóc sức khỏe giữa các ca làm." />
      <div className="module-grid"><ActionCard id="rest" icon={Bed} /><ActionCard id="exercise" icon={Dumbbell} /><ActionCard id="clinic" icon={Stethoscope} /></div>
    </div>
  )
}
