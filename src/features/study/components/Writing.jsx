import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Eraser, Flame, RotateCcw, Star, Undo2 } from 'lucide-react'
import { useGameStore } from '../../../stores/gameStore.js'
import { shuffle } from '../utils/questions.js'
import { Progress } from './Practice.jsx'

function drawStrokes(canvas, strokes) {
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#284e3c'
  ctx.lineWidth = 15
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const stroke of strokes) {
    ctx.beginPath()
    ctx.moveTo(stroke[0].x, stroke[0].y)
    if (stroke.length === 1) ctx.lineTo(stroke[0].x + 0.1, stroke[0].y)
    for (const point of stroke.slice(1)) ctx.lineTo(point.x, point.y)
    ctx.stroke()
  }
}

function drawGuide(canvas, symbol) {
  const context = canvas.getContext('2d')
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.font = '340px "Noto Sans JP", "Yu Gothic", Meiryo, sans-serif'
  context.fillStyle = '#355a4a'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(symbol, canvas.width / 2, canvas.height / 2)
}

async function loadModel() {
  const { prepareRecognizer } = await import('../utils/handwriting.js')
  await prepareRecognizer()
}

function WritingPad({ letter, onAnswer, onNext, last, practice, template, setTemplate }) {
  const [hasInk, setHasInk] = useState(false)
  const [status, setStatus] = useState('loading')
  const [prediction, setPrediction] = useState('')
  const canvas = useRef(null)
  const guide = useRef(null)
  const strokes = useRef([])
  const pointer = useRef(null)
  const active = useRef(false)
  const correct = status === 'correct'
  const locked = correct || status === 'checking'

  useEffect(() => {
    active.current = true
    drawGuide(guide.current, letter.symbol)
    return () => { active.current = false }
  }, [letter.symbol])

  useEffect(() => {
    if (status !== 'loading') return
    let cancelled = false
    loadModel().then(
      () => { if (!cancelled) setStatus('ready') },
      () => { if (!cancelled) setStatus('error') },
    )
    return () => { cancelled = true }
  }, [status])

  function append(event) {
    const target = canvas.current
    const bounds = target.getBoundingClientRect()
    strokes.current.at(-1).push({
      x: (event.clientX - bounds.left) * target.width / bounds.width,
      y: (event.clientY - bounds.top) * target.height / bounds.height,
    })
    drawStrokes(target, strokes.current)
  }

  function edit(undo) {
    if (pointer.current !== null) return
    if (undo) strokes.current.pop()
    else strokes.current = []
    drawStrokes(canvas.current, strokes.current)
    setHasInk(strokes.current.length > 0)
    if (status === 'wrong' || status === 'unclear') setStatus('ready')
  }

  async function check() {
    if (pointer.current !== null || status !== 'ready' || !hasInk) return
    setStatus('checking')
    try {
      const { recognize } = await import('../utils/handwriting.js')
      const answer = await recognize(canvas.current, letter, guide.current)
      if (!active.current) return
      setStatus(answer.status)
      setPrediction(answer.symbol)
      if (answer.status !== 'unclear') onAnswer(answer.status === 'correct')
    } catch {
      if (active.current) setStatus('error')
    }
  }

  const messages = {
    loading: 'Đang tải mô hình nhận dạng…',
    ready: 'Viết theo mẫu bằng chuột, bút hoặc ngón tay.',
    checking: 'Đang đọc nét viết…',
    unclear: 'Chưa đọc rõ chữ. Hãy viết lớn hơn hoặc bổ sung nét còn thiếu.',
    wrong: 'AI đọc được ' + prediction + '. Hãy sửa nét hoặc xóa và viết lại.',
    correct: 'Đúng rồi! Bạn đã viết được ' + letter.symbol + '.',
    error: 'Chưa thể chạy mô hình nhận dạng. Hãy thử tải lại.',
  }

  return <div className="kana-writing" data-status={status}>
    <div className="kana-canvas">
      <canvas className="kana-guide" hidden={!template} ref={guide} width="480" height="480" aria-hidden="true" />
      <canvas ref={canvas} width="480" height="480" aria-label="Bảng luyện viết"
        onPointerDown={(event) => {
          if (locked || event.button !== 0 || pointer.current !== null) return
          event.currentTarget.setPointerCapture(event.pointerId)
          pointer.current = event.pointerId
          strokes.current.push([])
          append(event)
          setHasInk(true)
          if (status === 'wrong' || status === 'unclear') setStatus('ready')
        }}
        onPointerMove={(event) => { if (pointer.current === event.pointerId) append(event) }}
        onLostPointerCapture={(event) => { if (pointer.current === event.pointerId) pointer.current = null }} />
    </div>
    <div className="kana-writing-tools">
      <div className="kana-sample">
        <strong lang="ja">{letter.symbol}</strong>
        <div><small>Chữ mẫu</small><h2>{letter.romaji}</h2></div>
      </div>
      <label><input type="checkbox" checked={template} onChange={(event) => setTemplate(event.target.checked)} /> Hiện mẫu mờ</label>
      <div className="kana-actions">
        <button type="button" disabled={locked || !hasInk} onClick={() => edit(true)}><Undo2 size={16} /> Hoàn tác</button>
        <button type="button" disabled={locked || !hasInk} onClick={() => edit(false)}><Eraser size={16} /> Xóa bảng</button>
      </div>
      <p role="status">{messages[status]}</p>
      {correct ? <button className="kana-primary" type="button" onClick={onNext}>
        {last ? 'Xem kết quả' : 'Chữ tiếp theo'} <ArrowRight size={17} />
      </button> : status === 'error' ?
        <button type="button" onClick={() => setStatus('loading')}><RotateCcw size={16} /> Tải lại mô hình</button> :
        <button className="kana-primary" type="button" disabled={!hasInk || status !== 'ready'} onClick={check}><Check size={17} /> Kiểm tra chữ</button>}
      {practice && !locked && <button type="button" onClick={onNext}>Bỏ qua chữ này</button>}
    </div>
  </div>
}

export default function Writing({ letters, lessonId, onExit }) {
  const [template, setTemplate] = useState(true)
  const [deck, setDeck] = useState(() => lessonId ? shuffle(letters) : letters)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [mistakes, setMistakes] = useState([])
  const [streak, setStreak] = useState(0)
  const record = useGameStore((state) => state.recordKanaAnswer)
  const submit = useGameStore((state) => state.submitKanaExam)
  const letter = deck[index]
  const stars = answers.filter((answer) => !mistakes.includes(answer.id)).length

  function answer(correct) {
    record(letter.id, correct)
    if (!correct) {
      setStreak(0)
      if (!mistakes.includes(letter.id)) setMistakes([...mistakes, letter.id])
      return
    }
    const updated = [...answers, { id: letter.id, direction: 'write', value: letter.symbol }]
    setAnswers(updated)
    if (!mistakes.includes(letter.id)) setStreak(streak + 1)
    if (lessonId && updated.length === deck.length) submit(lessonId, updated, 'write')
  }

  function next() {
    if (answers.at(-1)?.id !== letter.id) setStreak(0)
    setIndex(index + 1)
  }

  function replay() {
    setDeck(shuffle(letters))
    setIndex(0)
    setAnswers([])
    setMistakes([])
    setStreak(0)
  }

  if (!letter) {
    const review = deck.filter((item) => !answers.some((a) => a.id === item.id) || mistakes.includes(item.id))
    return <section className="kana-result" aria-live="polite">
      <h2>{lessonId ? 'Đã vượt qua thử thách viết!' : 'Kết quả luyện viết'}</h2>
      <p>Viết đúng {answers.length}/{deck.length} chữ · {stars} sao cho những chữ đúng ngay lần đầu.</p>
      {review.length > 0 && <p>Chữ cần ôn <strong lang="ja">{review.map((item) => item.symbol).join(' · ')}</strong></p>}
      <div className="kana-actions">
        <button type="button" onClick={replay}><RotateCcw size={16} /> Chơi lại</button>
        <button type="button" className="kana-primary" onClick={onExit}>{lessonId ? 'Quay lại bài học' : 'Về bảng chữ'}</button>
      </div>
    </section>
  }

  return <div className="kana-stack">
    <div className="kana-section-title kana-writing-score">
      <h2>Thử thách viết</h2>
      <span><Star size={17} fill="currentColor" /> {stars} sao <Flame size={17} /> Chuỗi đúng {streak}</span>
    </div>
    <Progress value={answers.length} max={deck.length} label={'Chữ ' + (index + 1) + ' · Đã viết đúng'} />
    <WritingPad key={letter.id} letter={letter} onAnswer={answer} onNext={next}
      last={index === deck.length - 1} practice={!lessonId} template={template} setTemplate={setTemplate} />
  </div>
}
