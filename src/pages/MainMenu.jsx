import { ArrowRight, BookOpen, FileText, Play, Settings, UserRound } from 'lucide-react'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import CharacterAvatar from '../components/game/CharacterAvatar.jsx'
import { useGameStore } from '../stores/gameStore.js'
import { campaign } from '../../shared/data/initialState.js'

export default function MainMenu() {
  const game = useGameStore((state) => state.game)
  const account = useGameStore((state) => state.account)
  const profile = useGameStore((state) => state.profile)
  return (
    <main className="wrap page narrow">
      <h1>Menu chính</h1>
      {(account || profile) && <p>Chào {account?.name ?? profile}.</p>}
      {game && (
        <Card className="save-card">
          <CharacterAvatar avatarId={game.player.avatarId} />
          <div><h2>{game.player.name}</h2><p>Osaka · Tuần {game.week}/{campaign.weeks}</p></div>
          <Button to={game.ending ? '/ending' : '/game'}><Play size={16} /> {game.ending ? 'Xem tổng kết' : 'Tiếp tục'}</Button>
        </Card>
      )}
      <div className="menu-actions">
        <Button to="/create-character">Chơi mới <ArrowRight size={17} /></Button>
        <Button to="/saves" variant="secondary"><FileText size={17} /> Bản lưu</Button>
        <Button to="/guide" variant="secondary"><BookOpen size={17} /> Hướng dẫn</Button>
        <Button to="/profile" variant="secondary"><UserRound size={17} /> {account ? 'Tài khoản' : 'Đăng nhập'}</Button>
        <Button to="/settings" variant="secondary"><Settings size={17} /> Cài đặt</Button>
      </div>
    </main>
  )
}
