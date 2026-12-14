import { useState } from 'react'
import { ArrowRight, Check, Languages, RotateCcw, Volume2 } from 'lucide-react'
import { conversations } from '../../../shared/features/journey/life.js'
import { places } from '../../../shared/features/journey/district.js'
import { useGameStore } from '../../stores/gameStore.js'
import { useJapaneseAudio } from '../study/hooks/useJapaneseAudio.js'

function Dialogue({ scene, back }) {
  const { run, pending, districtLife, syncError } = useGameStore()
  const { available, message, speak } = useJapaneseAudio()
  const [meaning,show] = useState(false)
  const [answer,choose] = useState(null)
  const [failed,fail] = useState(false)
  async function reply(i) {
    const previous = run.life?.phrases?.[scene.id]
    const save = !previous || (previous==='seen' && i===scene.correct)
    fail(false)
    if (save && !await districtLife(scene.id,run.seq,i)) return fail(true)
    choose(i)
  }
  const done = answer===scene.correct
  return <>
    <strong>{places[scene.place]} · {scene.title}</strong>
    <p>{scene.prompt}</p>
    <label><input type="checkbox" checked={meaning} onChange={e=>show(e.target.checked)}/> Hiện nghĩa tiếng Việt</label>
    {scene.choices.map(([jp,latin,vi],i)=><div className="life-answer" key={jp}
      data-mark={answer===i ? done?'correct':'wrong' : ''}>
      <button disabled={!!pending || done} onClick={()=>reply(i)}>
        <b lang="ja">{jp}</b><small>{latin}</small>
        {(meaning || answer===i) && <span>{vi}</span>}
      </button>
      {available && <button aria-label={'Nghe câu '+(i+1)} title="Nghe chậm" onClick={()=>speak({audioText:jp},true)}><Volume2/></button>}
    </div>)}
    {!available && <small>Máy chưa có giọng Nhật. Bạn có thể đọc phụ đề và phiên âm.</small>}
    {message && <small role="status">{message}</small>}
    {failed && <p role="alert">{syncError || 'Chưa lưu được câu trả lời. Hãy thử lại.'}</p>}
    {answer!==null && <p className="life-quote" role="status">
      {done ? scene.reply : 'Câu này có nghĩa khác. Thử câu còn lại nhé.'}
    </p>}
    <button onClick={back} disabled={!!pending}>{done?'Chọn tình huống tiếp theo':'Danh sách tình huống'} <ArrowRight/></button>
  </>
}

export default function Practice({ visit }) {
  const { place, life } = useGameStore(s=>s.run)
  const [scene,set] = useState(null)
  if (scene) return <Dialogue scene={scene} back={()=>set(null)}/>
  const review = place==='classroom'
  const list = conversations.filter(c=>review ? life?.phrases?.[c.id] : c.place===place)
  return <>
    <strong><Languages/> {review?'Các câu đã gặp':places[place]}</strong>
    <p>{review?'Chọn một câu để ôn lại.':'Chọn một tình huống rồi bấm câu bạn muốn nói.'} Luyện nói miễn phí, không cộng Kana.</p>
    {list.map(c=>{
      const status = life?.phrases?.[c.id]
      return <button key={c.id} onClick={()=>set(c)}>
        {status==='learned'?<Check/>:status?<RotateCcw/>:<Languages/>}
        {review && places[c.place]+' · '}{c.title}
        <small>{status==='learned'?'Đã đúng':status?'Ôn lại':'Mới'}</small>
      </button>
    })}
    {!list.length && <p>Trả lời ở kho, cửa hàng hoặc nhà ga để lưu câu vào sổ.</p>}
    {review ? <button onClick={()=>visit('journal')}>Tìm tình huống mới <ArrowRight/></button>
      : <button onClick={()=>visit('practice','classroom')}>Đến lớp ôn hội thoại <ArrowRight/></button>}
  </>
}
