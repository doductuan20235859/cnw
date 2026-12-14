import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import CharacterAvatar from '../components/game/CharacterAvatar.jsx'
import SetupSteps from '../components/game/SetupSteps.jsx'
import { avatars, backgrounds } from '../../shared/data/characters.js'
import { useGameStore } from '../stores/gameStore.js'

export default function CreateCharacter() {
  const draft = useGameStore((state) => state.draft)
  const setDraft = useGameStore((state) => state.setDraft)
  const navigate = useNavigate()

  function proceed(event) {
    event.preventDefault()
    if (draft.name.trim().length >= 2) navigate('/select-goal')
  }

  return (
    <main className="wrap narrow page">
      <SetupSteps current={0} />
      <h1>Tạo nhân vật</h1>
      <p>Chọn người sẽ bắt đầu cuộc sống mới tại Osaka.</p>
      <Card>
        <form className="form" onSubmit={proceed}>
          <label>Tên nhân vật<input required minLength="2" maxLength="40" placeholder="Ví dụ Nguyễn Văn Nam" value={draft.name} onChange={(event) => setDraft({ name: event.target.value })} /></label>
          <div className="form-grid">
            <label>Tuổi<input type="number" required min="18" max="65" value={draft.age} onChange={(event) => setDraft({ age: event.target.value === '' ? '' : Number(event.target.value) })} /></label>
            <label>Giới tính<select value={draft.gender} onChange={(event) => setDraft({ gender: event.target.value })}><option value="">Không chọn</option><option>Nam</option><option>Nữ</option><option>Khác</option></select></label>
          </div>
          <label>Hoàn cảnh xuất thân
            <select value={draft.backgroundId} onChange={(event) => setDraft({ backgroundId: event.target.value })}>
              <option value="">Mặc định</option>
              {backgrounds.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          {draft.backgroundId && <p className="muted">{backgrounds.find(({ id }) => id === draft.backgroundId)?.detail}</p>}
          <fieldset>
            <legend>Ảnh đại diện</legend>
            <div className="avatar-options">
              {avatars.map(({ id, name }) => (
                <label key={id} className="choice avatar-choice">
                  <input type="radio" name="avatar" checked={draft.avatarId === id} onChange={() => setDraft({ avatarId: id })} />
                  <CharacterAvatar avatarId={id} /> <span>{name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="button-row"><Button to="/menu" variant="secondary">Quay lại</Button><Button type="submit" disabled={draft.name.trim().length < 2}>Tiếp tục <ArrowRight size={17} /></Button></div>
        </form>
      </Card>
    </main>
  )
}
