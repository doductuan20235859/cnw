import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import { useGameStore } from '../stores/gameStore.js'

export default function ProfilePage() {
  const { account, authenticate, logout, busy, clearError, profile, setProfile } = useGameStore()
  const [registering, setRegistering] = useState(false)
  const navigate = useNavigate()

  async function submit(event) {
    event.preventDefault()
    const credentials = Object.fromEntries(new FormData(event.currentTarget))
    if (await authenticate(credentials, registering)) navigate('/menu')
  }

  function changeMode() {
    clearError()
    setRegistering(!registering)
  }

  return (
    <main className="wrap narrow page">
      <h1>{account ? 'Tài khoản' : registering ? 'Đăng ký' : 'Đăng nhập'}</h1>
      {account ? <Card>
        <h2>{account.name}</h2>
        <p>{account.email}</p>
        <div className="button-row"><Button to="/menu">Về menu</Button>
          <Button variant="secondary" disabled={busy} onClick={async () => { if (await logout()) navigate('/menu') }}>Đăng xuất</Button>
        </div>
      </Card> : <>
        <p>Đăng nhập để lưu chiến dịch vào tài khoản và tiếp tục trên thiết bị khác.</p>
        <Card>
          <form key={String(registering)} className="form" onSubmit={submit}>
            {registering && <label>Tên hiển thị<input name="name" autoComplete="nickname" required minLength="2" maxLength="40" /></label>}
            <label>Email<input name="email" type="email" autoComplete="username" required maxLength="254" /></label>
            <label>Mật khẩu<input name="password" type="password" minLength="12" maxLength="128" required autoComplete={registering ? 'new-password' : 'current-password'} /></label>
            <div className="button-row">
              <Button type="submit" disabled={busy}>{registering ? 'Tạo tài khoản' : 'Đăng nhập'}</Button>
              <Button variant="secondary" disabled={busy} onClick={changeMode}>{registering ? 'Đã có tài khoản' : 'Tạo tài khoản mới'}</Button>
            </div>
          </form>
        </Card>
        <Card>
          <h2>Hồ sơ chơi thử</h2>
          <p>Tên này và bản lưu chơi thử được lưu trên trình duyệt.</p>
          <form className="inline-form" onSubmit={(event) => {
            event.preventDefault()
            const name = String(new FormData(event.currentTarget).get('profile')).trim()
            if (name.length >= 2) {
              setProfile(name)
              navigate('/menu')
            }
          }}>
            <label>Tên hiển thị<input name="profile" minLength="2" maxLength="40" defaultValue={profile ?? ''} required /></label>
            <Button type="submit" variant="secondary">Lưu tên</Button>
          </form>
        </Card>
        <Button to="/menu" variant="secondary">Về menu</Button>
      </>}
    </main>
  )
}

