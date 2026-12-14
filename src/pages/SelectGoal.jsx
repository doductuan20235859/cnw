import { ArrowRight, Target } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import SetupSteps from '../components/game/SetupSteps.jsx'
import Button from '../components/ui/Button.jsx'
import { goals } from '../../shared/data/initialState.js'
import { useGameStore } from '../stores/gameStore.js'

export default function SelectGoal() {
  const draft = useGameStore((state) => state.draft)
  const setDraft = useGameStore((state) => state.setDraft)
  if (draft.name.trim().length < 2) return <Navigate to="/create-character" replace />
  return (
    <main className="wrap narrow page">
      <SetupSteps current={1} />
      <h1>Chọn mục tiêu</h1>
      <p>Bạn muốn đạt được điều gì sau 12 tuần ở Osaka?</p>
      <fieldset className="choices">
        <legend className="sr-only">Mục tiêu cá nhân</legend>
        {goals.map(({ id, title, description }) => <label className="choice" key={id}>
          <input type="radio" name="goal" checked={draft.goalId === id} onChange={() => setDraft({ goalId: id })} />
          <Target size={21} /><span><strong>{title}</strong><small>{description}</small></span>
        </label>)}
      </fieldset>
      <div className="button-row"><Button to="/create-character" variant="secondary">Quay lại</Button>
        {draft.goalId ? <Button to="/select-country">Tiếp tục <ArrowRight size={17} /></Button> : <Button disabled>Tiếp tục <ArrowRight size={17} /></Button>}
      </div>
    </main>
  )
}
