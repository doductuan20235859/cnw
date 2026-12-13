import { BookOpen, Languages, Wrench } from 'lucide-react'
import ActionCard from '../../components/game/ActionCard.jsx'
import ModuleHeading from '../../components/game/ModuleHeading.jsx'

export default function StudyPage() {
  return (
    <div className="module-page">
      <ModuleHeading icon={BookOpen} title="Học tập" description="Đầu tư thời gian và tiền để nâng cao kỹ năng." />
      <div className="module-grid"><ActionCard id="japanese" icon={Languages} /><ActionCard id="training" icon={Wrench} /></div>
    </div>
  )
}
