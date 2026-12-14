import { ArrowRight, BookOpen, Coins, HeartPulse, House, Landmark, Languages, Map, MapPin, Shovel, ShoppingBasket, Sprout, Trophy, X } from 'lucide-react'
import { WorldContext } from '../features/world/context.js'
import { places, vendorFor } from '../../shared/features/journey/district.js'
import { useContext, lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Link, NavLink, Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom'
import { avatars } from '../../shared/data/characters.js'
import Work from '../features/journey/Work.jsx'
import { Schedule, PlayArea } from '../features/journey/Journey.jsx'
import { reserve } from '../../shared/features/journey/rules.js'
import HomePage from '../features/home/HomePage.jsx'
import '../features/bank/bank.css'
import { letters } from '../../shared/features/bank/bankRules.js'
import { foodHealth } from '../../shared/features/home/homeRules.js'
import { canConsume, foods, yen } from '../../shared/features/job/lotusRules.js'
import { StressMeter, StressNotice } from '../features/stress/StressMeter.jsx'
import { japanesePoints } from '../../shared/features/study/studyProgress.js'
import { useGameStore } from '../stores/gameStore.js'
import Account, { AccountLink, SyncNotice } from './Account.jsx'
import './lotus-preview.css'
const BankPage = lazy(() => import('../features/bank/BankPage.jsx'))
const World = lazy(() => import('../features/world/World.jsx'))

const StudyCenter = lazy(() => import('../features/study/StudyCenter.jsx'))
const TravelPage = lazy(() => import('../features/travel/TravelPage.jsx'))
const LeaderboardPage = lazy(() => import('../features/leaderboard/LeaderboardPage.jsx'))

const links = [
  { path: '/game/job', title: 'Công việc', detail: 'Bảng việc làm', icon: Shovel },
  { path: '/game/shop', title: 'Đi chợ', detail: 'Mua thực phẩm', icon: ShoppingBasket },
  { path: '/game/study', title: 'Tiếng Nhật', detail: 'Học từ vựng', icon: BookOpen },
  { path: '/game/home', title: 'Phòng trọ', detail: 'Nghỉ ngơi và trang trí', icon: House },
  { path: '/game/bank', title: 'Ngân hàng', detail: 'Trả nợ và gửi tiền', icon: Landmark },
  { path: '/game/travel', title: 'Du lịch', detail: 'Khám phá Nhật Bản', icon: Map },
  { path: '/game/leaderboard', title: 'Xếp hạng', detail: 'Bảng điểm toàn máy chủ', icon: Trophy },
]

function PlayerPanel({ player, onDismiss }) {
  const avatar = avatars.find(({ id }) => id === player.avatarId)
  const farm = useGameStore((state) => state.farm)
  const japanese = useGameStore((state) => japanesePoints(state.study))
  return (
    <aside className="lotus-player lotus-card" aria-label="Chỉ số nhân vật">
      <div className="lotus-player-title"><h2>Nhân vật</h2><Link to="/create-character">Chỉnh sửa</Link></div>
      <div className="lotus-avatar-row">
        <img src={avatar.image} width="58" height="58" alt="" />
        <div><strong>{player.name}</strong><span>{player.age} tuổi · Lao động tại Nhật Bản</span></div>
      </div>
      <div className="lotus-stat-list">
        <div className="lotus-stat lotus-stat--health">
          <span className="lotus-stat-icon"><HeartPulse size={20} /></span>
          <div><span>Sức khỏe</span><strong>{farm.health} <small>/ 100</small></strong></div>
        </div>
        <progress aria-label="Sức khỏe" value={farm.health} max={100} />
        <div className="lotus-stat lotus-stat--money">
          <span className="lotus-stat-icon"><Coins size={20} /></span>
          <div><span>Tiền bạc</span><strong>{yen(farm.money)}</strong></div>
        </div>
        <div className="lotus-stat lotus-stat--language">
          <span className="lotus-stat-icon"><Languages size={20} /></span>
          <div><span>Tiếng Nhật</span><strong>{japanese} <small>điểm</small></strong></div>
        </div>
        <StressMeter />
      </div>
      {onDismiss && <div className="bank-welcome">
        <button type="button" aria-label="Đóng tin nhắn" onClick={onDismiss}><X size={16} /></button>
        <strong>Tin nhắn từ gia đình</strong>
        <p>{letters.welcome}</p>
      </div>}
    </aside>
  )
}

function PageTitle({ title, description }) {
  return <header className="lotus-page-title"><h1>{title}</h1><p>{description}</p></header>
}

const marketFoods = foods.map((food, id) => ({ ...food, id })).sort((a, b) => a.price - b.price)

function MarketPreview() {
  const world = useContext(WorldContext)
  const here = id=>world && vendorFor(world.place,id)===world.place
  const menu = world ? [...marketFoods].sort((a,b)=>Number(here(b.id))-Number(here(a.id))) : marketFoods
  const rent = useGameStore(reserve)
  const stress = useGameStore((state) => state.stress)
  const farm = useGameStore((state) => state.farm)
  const home = useGameStore((state) => state.home)
  const buy = useGameStore((state) => state.buyLotusFood)
  const [notice, setNotice] = useState(null)
  return (
    <>
      <PageTitle title="Đi chợ" description={home.equipped.fridge ? 'Tủ lạnh đang dùng giúp đồ ăn hồi thêm 10% sức khỏe. Số điểm bên dưới đã tính thưởng.' : 'Mua đồ ăn để hồi sức. Món có giá cao hơn sẽ hồi nhiều sức khỏe hơn.'} />
      <ul className="lotus-market" aria-label="Các món có thể mua">
        {menu.map(({ id, name, image, price, health, stressRecovery }) => (
          <li className="lotus-card lotus-food" key={name}>
            <div className="lotus-food-art">
              <img src={'/assets/' + image} alt="" />
              {notice?.id === id && <span role="status">+{notice.gained} HP{notice.recovered > 0 && ' · −'+notice.recovered+' Stress'}</span>}
            </div>
            <div className="lotus-food-body">
              <h2>{name}</h2>
              {world && <small>{here(id)?'Có tại đây':places[vendorFor(world.place,id)]}</small>}
              <p><HeartPulse size={16} /> +{foodHealth(health, home)} sức khỏe
                {stressRecovery && <><br/><span className="stress-food">−{stressRecovery} Stress</span></>}
              </p>
              <strong>{yen(price)}</strong>{!!rent && <small>Sau trọ {yen(farm.money-price-rent)}</small>}
              <button className="lotus-button lotus-start" disabled={!canConsume(foods[id], farm.health, stress) || farm.money < price} onClick={async () => {
                if (world) return world.order(id)
                const result = await buy(id)
                if (result) setNotice({ id, ...result })
              }}><ShoppingBasket size={16} /> {!canConsume(foods[id], farm.health, stress) ? 'Đã đầy sức khỏe' : farm.money < price ? 'Thiếu tiền' : !world ? 'Mua' : here(id) ? 'Chọn món' : 'Đến quán'}</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

function Brand() {
  return (
    <Link to="/" className="lotus-brand">
      <span><Sprout size={25} /></span>
      <div><strong>XKLĐ Simulator</strong><small>Hành trình tại Nhật Bản</small></div>
    </Link>
  )
}

function IntroLayout() {
  return (
    <div className="lotus-app lotus-intro">
      <header className="lotus-intro-header">
        <div>
          <Brand />
          <div className="lb-header-links">
            <Link className="lb-nav-link" to="/leaderboard"><Trophy size={16} /> Bảng xếp hạng</Link>
            <AccountLink />
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  )
}

function Welcome({ player, onSave }) {
  const { archives, resumeRun, cloudUser, selectCloud, pending } = useGameStore()
  return (
    <main className="lotus-welcome">
      <div className="lotus-welcome-copy">
        <p className="lotus-welcome-location"><MapPin size={17} /> Nhật Bản</p>
        <h1>Hành trình tại <span>Nhật Bản</span></h1>
        <p>Tạo nhân vật, bắt đầu công việc đào củ sen và học tiếng Nhật để tăng thu nhập.</p>
        {player
          ? <div className="lotus-intro-actions"><Link className="lotus-button lotus-start" to="/game">Tiếp tục với {player.name} <ArrowRight size={19} /></Link><Link className="lotus-edit" to="/create-character">Chỉnh sửa nhân vật</Link></div>
          : <Link className="lotus-button lotus-start" to="/create-character">Bắt đầu hành trình <ArrowRight size={19} /></Link>}
        {player && <div className="journey">
          <Link to="/new">Tạo hành trình mới ở ô khác</Link>
          {archives.map((item,i)=><button key={i} disabled={!!pending} onClick={()=>cloudUser ? selectCloud(i) : onSave(resumeRun(i,player))}>Mở {item.player.name} · Tuần {item.run.week} · {item.run.ending?.reason || (item.run.challenge?'Thử thách':'Tự do')}</button>)}
        </div>}
      </div>
      <img src="/assets/lotus-field.png" alt="Ruộng sen và người lao động thu hoạch củ sen tại Nhật Bản" />
    </main>
  )
}

const profileKey = 'xkld-lotus-player'

function readPlayer() {
  try {
    const player = JSON.parse(localStorage.getItem(profileKey))
    if (player && typeof player.name === 'string' && player.name.trim().length >= 2
      && Number.isInteger(player.age) && player.age >= 18 && player.age <= 65
      && avatars.some(({ id }) => id === player.avatarId)) return player
  } catch {
    // A missing or unreadable profile starts at the intro.
  }
  return null
}

function CharacterSetup({ player, onSave, previous }) {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const {cloudUser,saveCloudPlayer,pending}=useGameStore()
  async function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get('name')).trim()
    if (name.length < 2) {
      setError('Tên nhân vật cần ít nhất 2 ký tự.')
      return
    }
    const profile={ name, age:Number(fields.get('age')), avatarId:fields.get('avatar') }
    const challenge=fields.get('mode')==='challenge'
    if (cloudUser) {
      if(!await saveCloudPlayer(profile,challenge,!!player)) return
    } else {
      if (!player) useGameStore.getState().newRun(challenge,previous)
      onSave(profile)
    }
    navigate('/game')
  }

  return (
    <main className="lotus-setup">
      <PageTitle title={player ? 'Chỉnh sửa nhân vật' : 'Tạo nhân vật'} description="Nhập thông tin cơ bản để bắt đầu công việc tại Nhật Bản." />
      <form className="lotus-card lotus-setup-form" onSubmit={submit}>
        <label>Tên nhân vật<input name="name" required minLength={2} maxLength={40} placeholder="Ví dụ Nguyễn Văn Nam" defaultValue={player?.name ?? ''} onChange={() => setError('')} /></label>
        {error && <p className="lotus-setup-error" role="alert">{error}</p>}
        <label>Tuổi<input name="age" type="number" min={18} max={65} step={1} required defaultValue={player?.age ?? ''} /></label>
        {!player && <fieldset className="journey"><legend>Chế độ</legend>
          <label><input type="radio" name="mode" value="free" defaultChecked/> Tự do · Không có hạn trả nợ</label>
          <label><input type="radio" name="mode" value="challenge"/> Thử thách · 20 lượt/tuần, 2.000 ¥ tiền trọ</label>
          <small>Trả 500.000 ¥ trước khi chốt tuần 50. Hết HP, quá tải hai lần trong tuần hoặc còn nợ trọ cũ sau lần thu tiếp theo đều kết thúc hành trình.</small>
        </fieldset>}
        <fieldset>
          <legend>Ảnh đại diện</legend>
          <div className="lotus-avatars">
            {avatars.map((avatar) => <label key={avatar.id}>
              <input name="avatar" value={avatar.id} type="radio" required defaultChecked={avatar.id === (player?.avatarId ?? avatars[0].id)} />
              <img src={avatar.image} alt="" width="55" height="55" />
              <span>{avatar.name}</span>
            </label>)}
          </div>
        </fieldset>
        <div className="lotus-intro-actions">
          <Link className="lotus-edit" to={player ? '/game' : '/'}>Quay lại</Link>
          <button className="lotus-button lotus-start" type="submit" disabled={!!pending}>{player ? 'Lưu nhân vật' : 'Bắt đầu'} <ArrowRight size={19} /></button>
        </div>
      </form>
    </main>
  )
}

function GamePreview({ player, onDismiss }) {
  const [classic, setClassic] = useState(false)
  const initializeBank = useGameStore((state) => state.initializeBank)
  const bankReady = useGameStore((state) => Boolean(state.bank))
  useEffect(() => { if (player) initializeBank() }, [player, initializeBank])
  if (!player) return <Navigate to="/create-character" replace />
  if (!bankReady) return null
  if (!classic) return <Suspense fallback={<p role="status">Đang mở khu phố…</p>}>
    <World player={player} links={links} welcome={!!onDismiss}
      playerPanel={<PlayerPanel player={player} onDismiss={onDismiss}/>} classic={()=>setClassic(true)}/>
  </Suspense>
  return (
      <div className="lotus-app">
        <aside className="lotus-sidebar">
          <Brand />
          <button className="lotus-button lotus-start" onClick={()=>setClassic(false)}>Giao diện bản đồ</button>
          <nav aria-label="Các mục chơi">
            {links.map(({ path, title, detail, icon: Icon }) => (
              <NavLink key={path} to={path} end><Icon size={21} /><span><strong>{title}</strong><small>{detail}</small></span></NavLink>
            ))}
          </nav>
        </aside>
        <div className="lotus-content">
          <div className="lotus-topline"><span><MapPin size={17} /> Nhật Bản</span><AccountLink /></div>
          <Schedule/>
          <div className="lotus-grid">
            <main className="lotus-main">
              <PlayArea />
            </main>
            <PlayerPanel player={player} onDismiss={onDismiss} />
            <StressNotice />
          </div>
        </div>
      </div>
  )
}

export default function LotusPreview() {
  const [guest, setPlayer] = useState(readPlayer)
  const {cloudUser,cloudPlayer,cloudReady,startCloud,syncBlocked}=useGameStore()
  useEffect(()=>{void startCloud()},[startCloud])
  const player=cloudUser ? cloudPlayer : guest
  const [welcome, setWelcome] = useState(false)

  function savePlayer(profile) {
    if (!player) setWelcome(true)
    setPlayer(profile)
    try {
      localStorage.setItem(profileKey, JSON.stringify(profile))
    } catch {
      // Continue with the profile from this tab when storage is unavailable.
    }
  }

  if (!cloudReady) return <p role="status">Đang kiểm tra phiên chơi…</p>
  if (syncBlocked) return <SyncNotice/>
  return (
    <BrowserRouter>
      <SyncNotice/>
      <Routes>
        <Route element={<IntroLayout />}>
          <Route index element={<Welcome player={player} onSave={savePlayer} />} />
          <Route path="account" element={<Account />} />
          <Route path="leaderboard" element={<Suspense fallback={<p role="status">Đang tải bảng xếp hạng…</p>}><LeaderboardPage standalone /></Suspense>} />
          <Route path="new" element={<CharacterSetup previous={player} onSave={savePlayer} />} />
          <Route path="create-character" element={<CharacterSetup player={player} onSave={savePlayer} />} />
        </Route>
        <Route path="game" element={<GamePreview player={player} onDismiss={welcome ? () => setWelcome(false) : null} />}>
          <Route index element={<Work />} />
          <Route path="job" element={<Work />} />
          <Route path="shop" element={<MarketPreview />} />
          <Route path="study/*" element={<Suspense fallback={<p>Đang mở lớp học…</p>}><StudyCenter /></Suspense>} />
          <Route path="home" element={<HomePage player={player} />} />
          <Route path="bank" element={<Suspense fallback={<p>Đang mở ngân hàng…</p>}><BankPage /></Suspense>} />
          <Route path="travel" element={<Suspense fallback={<p>Đang mở bản đồ…</p>}><TravelPage /></Suspense>} />
          <Route path="leaderboard" element={<Suspense fallback={<p role="status">Đang tải bảng xếp hạng…</p>}><LeaderboardPage /></Suspense>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
