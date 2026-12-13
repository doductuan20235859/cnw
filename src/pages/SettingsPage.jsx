import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Modal from '../components/ui/Modal.jsx'
import { useGameStore } from '../stores/gameStore.js'

export default function SettingsPage() {
  const game = useGameStore((state) => state.game)
  const account = useGameStore((state) => state.account)
  const busy = useGameStore((state) => state.busy)
  const endEarly = useGameStore((state) => state.endEarly)
  const [confirm, setConfirm] = useState(false)
  const navigate = useNavigate()
  return (
    <main className="wrap narrow page">
      <h1>Cài đặt</h1>
      <Card className="form">
        <div><h2>Tiến trình</h2><p>Game tự động lưu {account ? 'vào tài khoản' : 'vào trình duyệt'} sau mỗi thay đổi.</p></div>
        <div className="button-row"><Button to="/saves" variant="secondary">Quản lý bản lưu</Button><Button to="/profile" variant="secondary">Tài khoản</Button></div>
      </Card>
      {game?.phase === 'PLAYING' && <Card><h2>Kết thúc hành trình</h2><p>Trở về sớm và xem tổng kết đến thời điểm hiện tại.</p><Button variant="danger" onClick={() => setConfirm(true)}>Trở về Việt Nam</Button></Card>}
      <Button to={game && !game.ending ? '/game' : '/menu'} variant="secondary">Quay lại</Button>
      {confirm && <Modal title="Trở về Việt Nam?" onClose={() => setConfirm(false)}>
        <p>Phiên chơi hiện tại sẽ kết thúc ngay.</p>
        <div className="button-row"><Button variant="secondary" onClick={() => setConfirm(false)}>Tiếp tục chơi</Button><Button variant="danger" disabled={busy} onClick={async () => { if (await endEarly()) navigate('/ending'); else setConfirm(false) }}>Xác nhận trở về</Button></div>
      </Modal>}
    </main>
  )
}
