import { ArrowRight, ChevronRight, CircleHelp, MapPin, Target, Wallet, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import { japan } from '../../shared/data/countries.js'
import { campaign, goals } from '../../shared/data/initialState.js'
import { navigation } from '../data/locations.js'
import { useGameStore } from '../stores/gameStore.js'
import { yen } from '../utils/format.js'

export default function Dashboard() {
  const game = useGameStore((state) => state.game)
  const goal = goals.find(({ id }) => id === game.goalId)

  return (
    <div className="dashboard">
      <section className="city-hero" aria-labelledby="city-heading">
        <img src={japan.image} alt="" aria-hidden="true" />
        <div className="city-copy">
          <p className="eyebrow"><MapPin size={15} /> {japan.city}, {japan.name}</p>
          <h1 id="city-heading">Cuộc sống ở Osaka</h1>
          <p>Tuần {game.week} trong hành trình {campaign.weeks} tuần của bạn.</p>
          <progress aria-label="Tiến độ chiến dịch" value={game.settledWeek} max={campaign.weeks} />
        </div>
      </section>
      <div className="overview-grid">
        <Card className="overview"><span className="tile-icon tile-icon--mint"><Wallet size={20} /></span><div><p>Nợ còn lại</p><strong>{yen(game.finance.debt)}</strong></div></Card>
        <Card className="overview"><span className="tile-icon tile-icon--purple"><Target size={20} /></span><div><p>Mục tiêu cá nhân</p><strong>{goal.title}</strong><small>{goal.description}</small></div></Card>
        <Card className="overview"><span className="tile-icon tile-icon--gold"><Zap size={20} /></span><div><p>Điểm hành động</p><strong>{game.ap}/{campaign.actionPoints} AP</strong></div></Card>
      </div>
      <section className="locations">
        <div className="section-title"><h2>Địa điểm</h2><Link className="text-link" to="/guide"><CircleHelp size={17} /> Hướng dẫn</Link></div>
        <div className="location-grid">
          {navigation.filter(({ place }) => place).map(({ to, place, detail, icon: Icon, tone }) => (
            <Link className="location-card" to={to} key={to}>
              <span className={'tile-icon tile-icon--' + tone}><Icon size={21} /></span>
              <span><strong>{place}</strong><small>{detail}</small></span>
              <ChevronRight size={17} className="location-arrow" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
      {game.week === 1 && <div className="notice">Tuần đầu tiên, hãy chọn một hoạt động rồi tổng kết tuần. <Button to="/game/job" variant="secondary">Đến công ty <ArrowRight size={15} /></Button></div>}
    </div>
  )
}
