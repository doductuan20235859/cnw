import { useState } from 'react'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Modal from '../components/ui/Modal.jsx'
import { useGameStore } from '../stores/gameStore.js'

export default function SavesPage() {
  const game = useGameStore((state) => state.game)
  const account = useGameStore((state) => state.account)
  const busy = useGameStore((state) => state.busy)
  const resetGame = useGameStore((state) => state.resetGame)
  const [confirm, setConfirm] = useState(false)

  return (
    <main className="wrap narrow page">
      <h1>Bản lưu</h1>
      <p>Chiến dịch demo có một bản lưu tự động {account ? 'gắn với tài khoản của bạn' : 'trên trình duyệt này'}.</p>
      <Card>
        {game ? <>
          <h2>{game.player.name}</h2>
          <p>Osaka · Tuần {game.week} {game.ending && '· Đã tổng kết'}</p>
          <div className="button-row"><Button to={game.ending ? '/ending' : '/game'}>Mở bản lưu</Button><Button variant="danger" onClick={() => setConfirm(true)}>Xóa bản lưu</Button></div>
        </> : <p>Chưa có bản lưu.</p>}
      </Card>
      <Button to="/menu" variant="secondary">Về menu</Button>
      {confirm && <Modal title="Xóa bản lưu?" onClose={() => setConfirm(false)}>
        <p>Tiến trình hiện tại sẽ bị xóa {account ? 'khỏi tài khoản' : 'khỏi trình duyệt này'}.</p>
        <div className="button-row"><Button variant="secondary" onClick={() => setConfirm(false)}>Hủy</Button><Button variant="danger" disabled={busy} onClick={async () => { await resetGame(); setConfirm(false) }}>Xác nhận xóa</Button></div>
      </Modal>}
    </main>
  )
}
