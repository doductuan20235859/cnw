import { BriefcaseBusiness, Hammer } from 'lucide-react'
import ActionCard from '../../components/game/ActionCard.jsx'
import ModuleHeading from '../../components/game/ModuleHeading.jsx'
import Card from '../../components/ui/Card.jsx'
import { jobs } from '../../../shared/data/initialState.js'
import { useGameStore } from '../../stores/gameStore.js'
import { yen } from '../../utils/format.js'

export default function JobPage() {
  const { jobId, totalOvertime } = useGameStore((state) => state.game)
  const job = jobs.find(({ id }) => id === jobId)
  return (
    <div className="module-page">
      <ModuleHeading icon={BriefcaseBusiness} title="Công việc" description="Theo dõi nghề hiện tại và chọn ca làm thêm." />
      <Card><h2>{job.title}</h2><p>{job.description}</p><p>Lương cơ bản <strong>{yen(job.salary)}/tuần</strong> · Đã tăng ca <strong>{totalOvertime} lần</strong></p></Card>
      <ActionCard id="overtime" icon={Hammer} />
    </div>
  )
}
