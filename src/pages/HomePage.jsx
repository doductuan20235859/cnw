import { ArrowRight, CalendarDays, MapPin, Target, Zap } from 'lucide-react'
import Button from '../components/ui/Button.jsx'
import { japan } from '../../shared/data/countries.js'
import { campaign } from '../../shared/data/initialState.js'
import { useGameStore } from '../stores/gameStore.js'

export default function HomePage() {
  const game = useGameStore((state) => state.game)
  return (
    <main className="landing wrap">
      <section className="landing-hero">
        <div className="landing-copy">
          <p className="eyebrow"><span /> Mô phỏng cuộc sống tại Nhật Bản</p>
          <h1>Hành trình<br /><em>đổi đời.</em></h1>
          <p className="landing-description">Từ những ngày đầu ở Osaka đến lúc quyết định tương lai, bạn sẽ cân bằng công việc, khoản nợ và cuộc sống xa nhà như thế nào?</p>
          <div className="button-row">
            <Button to={game ? '/menu' : '/create-character'}>{game ? 'Vào menu' : 'Bắt đầu hành trình'} <ArrowRight size={19} /></Button>
            <Button to="/guide" variant="secondary">Cách chơi</Button>
          </div>
        </div>
        <figure className="landing-art">
          <div className="art-grid" aria-hidden="true" />
          <img src={japan.image} alt="Phố Nhật Bản với nhà mái ngói, cửa hàng và giao lộ vẽ bằng pixel art" />
          <figcaption><MapPin size={18} /><span><strong>Osaka</strong><small>Nhật Bản</small></span><span className="art-coordinate">大阪</span></figcaption>
        </figure>
      </section>
      <section className="landing-details" aria-label="Thông tin chiến dịch">
        <div><span className="module-icon"><CalendarDays size={23} /></span><div><strong>{campaign.weeks} tuần</strong><p>Mỗi tuần là một lượt chơi.</p></div></div>
        <div><span className="module-icon"><Zap size={23} /></span><div><strong>{campaign.actionPoints} AP mỗi tuần</strong><p>Chọn việc cần làm trước khi hết tuần.</p></div></div>
        <div><span className="module-icon"><Target size={23} /></span><div><strong>3 mục tiêu cá nhân</strong><p>Kiếm vốn, học tiếng Nhật hoặc sống cân bằng.</p></div></div>
      </section>
    </main>
  )
}
