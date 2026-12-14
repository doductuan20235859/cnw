import { ArrowRight, LogIn, MapPin, Plus, UserPlus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useGameStore } from '../stores/gameStore.js'
import { avatars } from '../../shared/data/characters.js'
import './welcome.css'

function ContinueGame({ player }) {
  const {archives,selectCloud,pending,run}=useGameStore()
  const navigate=useNavigate()
  const avatar=avatars.find(a=>a.id===player.avatarId)
  async function resume(index) {
    if (await selectCloud(index)) navigate('/game')
  }

  return <section className="title-saves" aria-label="Hành trình của bạn">
    <div className="title-profile">
      <img width="52" height="52" src={avatar?.image} alt="" />
      <div><strong>{player.name}</strong><small>Tuần {run.week} · {run.ending?.reason || (run.challenge?'Thử thách':'Tự do')}</small></div>
      <Link to="/create-character">Chỉnh sửa nhân vật</Link>
    </div>
    <div className="title-actions">
      <Link className="title-primary" to="/game" aria-label={'Tiếp tục với '+player.name}>Tiếp tục <ArrowRight size={20}/></Link>
      <Link to="/new"><Plus size={18}/> Hành trình mới</Link>
    </div>
    {!!archives.length && <details>
      <summary>Chọn ô lưu khác ({archives.length})</summary>
      {archives.map((item,i)=><button key={item.id} disabled={!!pending} onClick={()=>resume(i)}>
        <span>Mở {item.player.name}</span>
        <small>Tuần {item.run.week} · {item.run.ending?.reason || (item.run.challenge?'Thử thách':'Tự do')}</small>
      </button>)}
    </details>}
  </section>
}

export default function Welcome() {
  const {cloudPlayer,cloudUser}=useGameStore()
  return <main className="title-menu">
    <div className="title-content">
      <div className="title-location"><MapPin size={17}/> Osaka · Nhật Bản</div>
      <h1>Hành trình <span>đổi đời</span></h1>
      {!cloudUser ? <>
        <p>Nhận ca đầu tiên, học tiếng Nhật và xây dựng cuộc sống mới ở Osaka.</p>
        <div className="title-actions">
          <Link className="title-primary" to="/account"><LogIn size={20}/> Đăng nhập</Link>
          <Link to="/account?mode=register"><UserPlus size={20}/> Đăng ký</Link>
        </div>
        <small>Đăng nhập hoặc đăng ký để tạo nhân vật.</small>
      </> : cloudPlayer ? <ContinueGame player={cloudPlayer}/> : <>
        <p>Chào {cloudUser.name}! Hãy chọn tên, diện mạo và chế độ chơi cho hành trình đầu tiên.</p>
        <div className="title-actions">
          <Link className="title-primary" to="/create-character">Tạo nhân vật <ArrowRight size={20}/></Link>
        </div>
      </>}
    </div>
  </main>
}
