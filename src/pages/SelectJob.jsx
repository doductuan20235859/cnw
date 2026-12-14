import { ArrowRight, BriefcaseBusiness } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import SetupSteps from '../components/game/SetupSteps.jsx'
import Button from '../components/ui/Button.jsx'
import Modal from '../components/ui/Modal.jsx'
import { jobs } from '../../shared/data/initialState.js'
import { useGameStore } from '../stores/gameStore.js'
import { yen } from '../utils/format.js'

export default function SelectJob() {
  const { draft, game, account, busy, setDraft, startGame } = useGameStore()
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  if (!draft.countryId) return <Navigate to="/select-country" replace />

  async function start() {
    if (await startGame()) navigate('/game')
    else if (!account) setError('Hãy kiểm tra lại tên, tuổi, mục tiêu và nghề nghiệp.')
    setConfirm(false)
  }

  return (
    <main className="wrap narrow page">
      <SetupSteps current={3} />
      <h1>Chọn nghề nghiệp</h1>
      <p>Lương cơ bản được thanh toán vào cuối mỗi tuần.</p>
      <fieldset className="choices">
        <legend className="sr-only">Nghề nghiệp</legend>
        {jobs.map(({ id, title, description, salary }) => <label className="choice" key={id}>
          <input type="radio" name="job" checked={draft.jobId === id} onChange={() => setDraft({ jobId: id })} />
          <BriefcaseBusiness size={21} /><span><strong>{title} · {yen(salary)}/tuần</strong><small>{description}</small></span>
        </label>)}
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <div className="button-row"><Button to="/select-country" variant="secondary">Quay lại</Button><Button disabled={!draft.jobId || busy} onClick={() => game ? setConfirm(true) : start()}>Đến Osaka <ArrowRight size={17} /></Button></div>
      {confirm && <Modal title="Bắt đầu hành trình mới?" onClose={() => setConfirm(false)}>
        <p>Hành trình mới sẽ thay thế bản lưu {account ? 'của tài khoản này' : 'trên trình duyệt này'}.</p>
        <div className="button-row"><Button variant="secondary" onClick={() => setConfirm(false)}>Giữ bản lưu</Button><Button disabled={busy} onClick={start}>Bắt đầu chơi mới</Button></div>
      </Modal>}
    </main>
  )
}
