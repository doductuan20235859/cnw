import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useGameStore } from '../stores/gameStore.js'

export function AccountLink() {
  const user=useGameStore(s=>s.cloudUser)
  const pending=useGameStore(s=>s.pending)
  const blocked=useGameStore(s=>s.syncBlocked)
  return <Link className="account-link" to="/account">
    {user ? user.name+' · '+(blocked?'Cần tải lại':pending?'Đang lưu…':'Đã đồng bộ') : 'Đăng nhập · Lưu online'}
  </Link>
}

export function SyncNotice() {
  const {syncError,syncBlocked,cloudUser}=useGameStore()
  if(!syncError) return null
  return <div className="sync-notice" role="alert">
    {syncError} {!cloudUser && 'Chế độ khách chỉ lưu trên trình duyệt này.'}
    {syncBlocked && <button onClick={()=>window.location.reload()}>Tải lại bản lưu</button>}
    {!syncBlocked && <button onClick={()=>useGameStore.setState({syncError:''})}>Đóng</button>}
  </div>
}

export default function Account() {
  const {cloudUser,loginCloud,logoutCloud,pending,archives,cloudPlayer}=useGameStore()
  const [register,choose]=useState(false)
  const navigate=useNavigate()
  async function submit(event) {
    event.preventDefault()
    const data=Object.fromEntries(new FormData(event.currentTarget))
    if(await loginCloud(data,register)) navigate('/',{replace:true})
  }
  return <main className="lotus-setup">
    {cloudUser ? <section className="lotus-card journey">
      <h1>{cloudUser.name}</h1>
      <p>{cloudUser.email}</p>
      <p>{cloudPlayer ? 'Đang chơi với '+cloudPlayer.name+' · '+(archives.length+1)+' ô lưu' : 'Bạn chưa có hành trình. Về trang chủ để tạo nhân vật.'}</p>
      <p>Tiến trình tự động lưu vào tài khoản. Đăng xuất để trở về bản chơi khách trên máy này.</p>
      {!cloudPlayer && <Link className="lotus-button lotus-start" to="/create-character">Tạo nhân vật</Link>}
      <button disabled={!!pending} onClick={async()=>{if(await logoutCloud()) navigate('/',{replace:true})}}>Đăng xuất</button>
    </section> : <form className="lotus-card lotus-setup-form" onSubmit={submit}>
      <h1>{register?'Đăng ký':'Đăng nhập'}</h1>
      <p>Chơi trên nhiều thiết bị với cùng tài khoản. Bản chơi khách vẫn ở riêng trên trình duyệt này.</p>
      {register && <label>Tên hiển thị<input name="name" required minLength={2} maxLength={40} autoComplete="nickname"/></label>}
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
      <label>Mật khẩu (ít nhất 12 ký tự)<input name="password" type="password" required minLength={12} maxLength={128}
        autoComplete={register?'new-password':'current-password'}/></label>
      <button className="lotus-button lotus-start" disabled={!!pending}>{register?'Tạo tài khoản':'Đăng nhập'}</button>
      <button type="button" className="lotus-edit" disabled={!!pending} onClick={()=>choose(!register)}>
        {register?'Đã có tài khoản · Đăng nhập':'Chưa có tài khoản · Đăng ký'}</button>
    </form>}
    <Link className="lotus-edit" to="/">Về trang chủ</Link>
  </main>
}
