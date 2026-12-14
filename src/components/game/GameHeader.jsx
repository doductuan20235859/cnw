import { ArrowRight, CalendarDays, Settings, Wallet, Zap } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { campaign, jobs } from '../../../shared/data/initialState.js'
import { getWeekLabel } from '../../../shared/engine/timeSystem.js'
import { useGameStore } from '../../stores/gameStore.js'
import { yen } from '../../utils/format.js'
import Button from '../ui/Button.jsx'
import Modal from '../ui/Modal.jsx'
import Brand from './Brand.jsx'

export default function GameHeader() {
  const game = useGameStore((state) => state.game)
  const nextTurn = useGameStore((state) => state.nextTurn)
  const busy = useGameStore((state) => state.busy)
  const [confirm, setConfirm] = useState(false)
  const navigate = useNavigate()
  const { year, weekOfYear } = getWeekLabel(game.week, campaign.weeksPerYear)
  const job = jobs.find(({ id }) => id === game.jobId)
  const expenses = campaign.expenses.reduce((total, entry) => total + entry.amount, 0)
  const maxPayment = Math.min(game.finance.debt, Math.max(0, game.finance.money + job.salary - expenses))

  async function settle(event) {
    event.preventDefault()
    const amount = Number(new FormData(event.currentTarget).get('payment'))
    const settled = await nextTurn(amount)
    setConfirm(false)
    if (settled && useGameStore.getState().game.pendingEvent) navigate('/game/events')
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Brand />
        <div className="header-stats">
          <span><CalendarDays size={17} /><span><small>Năm {year}</small><strong>Tuần {weekOfYear}/{campaign.weeks}</strong></span></span>
          <span><Wallet size={17} /><span><small>Tiền mặt</small><strong>{yen(game.finance.money)}</strong></span></span>
          <span className="header-ap"><Zap size={17} /><span><small>Điểm hành động</small><strong>{game.ap}/{campaign.actionPoints} AP</strong></span></span>
        </div>
        <div className="header-actions">
          <Link to="/settings" className="icon-button" aria-label="Cài đặt"><Settings size={19} /></Link>
          {game.pendingEvent
            ? <Button to="/game/events">Xử lý sự kiện <ArrowRight size={17} /></Button>
            : <Button onClick={() => setConfirm(true)}>Kết thúc tuần <ArrowRight size={17} /></Button>}
        </div>
      </div>
      {confirm && (
        <Modal title={'Tổng kết tuần ' + game.week} onClose={() => setConfirm(false)}>
          <div className="summary-lines">
            <div><span>Lương cơ bản</span><strong className="positive">+{yen(job.salary)}</strong></div>
            <div><span>Chi phí sinh hoạt</span><strong>−{yen(expenses)}</strong></div>
            {game.ap > 0 && <p className="muted">Bạn còn {game.ap} AP. Điểm chưa dùng sẽ hết hạn khi tổng kết.</p>}
          </div>
          <form className="form" onSubmit={settle}>
            <label>Trả nợ cuối tuần (¥)
              <input name="payment" type="number" min="0" max={maxPayment} step="1" defaultValue={0} required />
            </label>
            <div className="button-row">
              <Button variant="secondary" onClick={() => setConfirm(false)}>Quay lại</Button>
            <Button type="submit" disabled={busy}>Xác nhận tổng kết <ArrowRight size={17} /></Button>
            </div>
          </form>
        </Modal>
      )}
    </header>
  )
}
