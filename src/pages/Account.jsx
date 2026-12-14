import { lotusState } from '../../shared/lotus.js'
import { storageError, watchStorage } from '../stores/guestStorage.js'
import { useSyncExternalStore } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useGameStore } from '../stores/gameStore.js'

export function AccountLink() {
  const user=useGameStore(s=>s.cloudUser)
  const pending=useGameStore(s=>s.pending)
  const blocked=useGameStore(s=>s.syncBlocked)
  const slot=useGameStore(s=>s.cloudVersion)
  return <Link className="account-link" to="/account">
    {user ? user.name+' · '+(blocked?'Cần tải lại':pending?'Đang đồng bộ…':slot?'Đã đồng bộ':'Chưa có nhân vật') : 'Đăng nhập · Lưu online'}
  </Link>
}

export function SyncNotice() {
  const {syncError,syncBlocked,cloudUser,pending,expired,retryCloud,returnToIntro,logoutCloud}=useGameStore()
  const warning=useSyncExternalStore(watchStorage,storageError)
  if (syncBlocked) return <main className="lotus-app lotus-setup">
    <section className="lotus-card journey" role="alert">
      <h1>{expired?'Phiên đăng nhập đã hết hạn':'Chưa tải được phiên chơi'}</h1>
      <p>{pending?'Đang kiểm tra phiên và ô lưu…':syncError}</p>
      <p>Hãy kết nối lại để kiểm tra tài khoản và các ô lưu.</p>
      {expired
        ? <button disabled={!!pending} onClick={()=>window.location.replace('/account')}>Đăng nhập lại</button>
        : <button disabled={!!pending} onClick={retryCloud}>Thử tải lại</button>}
      {cloudUser
        ? <button disabled={!!pending} onClick={async()=>{
            if (await logoutCloud()) window.location.replace('/')
          }}>Đăng xuất và về trang chủ</button>
        : <button disabled={!!pending} onClick={()=>{
            // The router mounts only after session recovery. Avoid reloading a failed request.
            window.history.replaceState(null,'','/')
            returnToIntro()
          }}>Về trang chủ</button>}
    </section>
  </main>
  if (!syncError && (cloudUser || !warning)) return null
  return <div className="sync-notice" role="alert">
    {syncError || warning}
    {syncError && <button onClick={()=>useGameStore.setState({syncError:''})}>Đóng</button>}
  </div>
}

function SaveSize() {
  const state=useGameStore()
  const player=state.cloudPlayer
  if (!player) return null
  const bytes=new TextEncoder().encode(JSON.stringify({player,state:lotusState(state)})).length
  return <small>Ô tài khoản · {player.name} · {(bytes/1024).toFixed(1)} KiB dữ liệu trò chơi (JSON)</small>
}

export default function Account() {
  const {cloudUser,loginCloud,logoutCloud,pending,archives,cloudPlayer}=useGameStore()
  const [params,changeMode]=useSearchParams()
  const register=params.get('mode')==='register'
  const navigate=useNavigate()
  async function submit(event) {
    event.preventDefault()
    const data=Object.fromEntries(new FormData(event.currentTarget))
    if (new TextEncoder().encode(data.password).length>128) {
      useGameStore.setState({syncError:'Mật khẩu vượt quá 128 byte. Hãy dùng mật khẩu ngắn hơn.'})
      return
    }
    if (await loginCloud(data,register)) {
      navigate(useGameStore.getState().cloudPlayer?'/':'/create-character',{replace:true})
    }
  }
  return <main className="lotus-setup">
    {cloudUser ? <section className="lotus-card journey">
      <h1>{cloudUser.name}</h1>
      <p>{cloudUser.email}</p>
      <SaveSize/>
      <p>{cloudPlayer ? 'Đang chơi với '+cloudPlayer.name+' · '+(archives.length+1)+' ô lưu' : 'Bạn chưa có hành trình. Tạo nhân vật để bắt đầu.'}</p>
      <p>Tiến trình tự động lưu vào tài khoản. Đăng xuất để trở về trang chủ.</p>
      {cloudPlayer && <Link className="lotus-button lotus-start" to="/game">Tiếp tục với {cloudPlayer.name}</Link>}
      {!cloudPlayer && <Link className="lotus-button lotus-start" to="/create-character">Tạo nhân vật</Link>}
      <button disabled={!!pending} onClick={async()=>{if(await logoutCloud()) navigate('/',{replace:true})}}>Đăng xuất</button>
    </section> : <form className="lotus-card lotus-setup-form" onSubmit={submit}>
      <h1>{register?'Đăng ký':'Đăng nhập'}</h1>
      <p>{register?'Đăng ký xong, bạn sẽ tạo nhân vật đầu tiên.':'Đăng nhập để tạo nhân vật hoặc tiếp tục hành trình đã lưu.'}</p>
      {register && <label>Tên hiển thị<input name="name" required minLength={2} maxLength={40} autoComplete="nickname"/></label>}
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
      <label>Mật khẩu (ít nhất 12 ký tự)<input name="password" type="password" required minLength={12} maxLength={128}
        autoComplete={register?'new-password':'current-password'}/></label>
      <button className="lotus-button lotus-start" disabled={!!pending}>{register?'Tạo tài khoản':'Đăng nhập'}</button>
      <button type="button" className="lotus-edit" disabled={!!pending} onClick={()=>{useGameStore.setState({syncError:''});changeMode(register?{}:{mode:'register'},{replace:true})}}>
        {register?'Đã có tài khoản · Đăng nhập':'Chưa có tài khoản · Đăng ký'}</button>
    </form>}
    <Link className="lotus-edit" to="/">Về trang chủ</Link>
  </main>
}
