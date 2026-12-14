import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, Ear, Grid2X2, Layers, Lock, Pencil, Puzzle, RotateCcw, Volume2 } from 'lucide-react'
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { useGameStore } from '../../stores/gameStore.js'
import { alphabets, letters, lessonById, lessonsByAlphabet } from '../../../shared/features/study/data/kana.js'
import { isUnlocked, japanesePoints } from '../../../shared/features/study/studyProgress.js'
import { stressConfig } from '../../../shared/features/stress/stressConfig.js'
import { Flashcards, Matching, Progress, Quiz } from './components/Practice.jsx'
import Writing from './components/Writing.jsx'
import { useJapaneseAudio } from './hooks/useJapaneseAudio.js'
import './kana.css'

const base = '/game/study'
const modes = [
  ['flash', 'Flashcard', Layers],
  ['quiz', 'Trắc nghiệm', Check],
  ['match', 'Ghép cặp', Puzzle],
  ['listen', 'Luyện nghe', Ear],
  ['write', 'Luyện viết', Pencil],
]

function Heading({ title, description, back }) {
  return <header className="kana-heading">
    {back && <Link to={back} className="kana-back"><ArrowLeft size={16} /> Quay lại</Link>}
    <h1>{title}</h1><p>{description}</p>
  </header>
}

function Center() {
  const study = useGameStore((state) => state.study)
  const lessonsSinceRest = useGameStore(s => s.stressState.consecutiveStudyCount)
  const recent = lessonById[study.recent]
  return <>
    <Heading title="Trung tâm tiếng Nhật" description="Học từng hàng chữ, luyện ghi nhớ rồi làm bài kiểm tra để xác nhận thành thạo." />
    <section className="lotus-card kana-card kana-center-progress">
      <div><h2>Tiến trình Kana</h2><Progress value={japanesePoints(study)} max={92} label="Chữ đã thành thạo" />
        <small>{lessonsSinceRest} bài mới từ lần nghỉ gần nhất. Từ bài thứ {stressConfig.freeLessons + 1}, mỗi bài mới đạt tăng {stressConfig.studyCost} Stress.</small>
      </div>
      {recent && <Link className="kana-button kana-primary" to={base + '/' + recent.letters[0].alphabet + '/lesson/' + recent.number}>Tiếp tục bài gần nhất <ArrowRight size={16} /></Link>}
    </section>
    <div className="kana-scripts">
      {Object.entries(alphabets).map(([id, title]) => {
        const list = lessonsByAlphabet[id]
        const mastered = list.flatMap((lesson) => lesson.letters).filter((letter) => study.mastered[letter.id]).length
        const current = list.find((lesson) => !study.completed[lesson.id]) ?? list.at(-1)
        return <section className="lotus-card kana-card kana-script" key={id}>
          <span className="kana-script-symbol" lang="ja">{list[0].letters[0].symbol}</span>
          <h2>{title}</h2><Progress label="Chữ thành thạo" value={mastered} max={46} />
          <div className="kana-actions">
            <Link className="kana-button kana-primary" to={base + '/' + id}><Grid2X2 size={17} /> Bảng chữ và bài học</Link>
            <Link className="kana-button" to={base + '/' + id + '/lesson/' + current.number}>Bài {current.number} <ArrowRight size={17} /></Link>
            <Link className="kana-button" to={base + '/' + id + '/practice/write'}><Pencil size={16} /> Luyện viết</Link>
          </div>
          <details>
            <summary>Danh sách bài học</summary>
            <LessonList alphabet={id} />
          </details>
        </section>
      })}
    </div>
    <div className="kana-actions"><Link className="kana-button" to={base + '/review'}><RotateCcw size={17} /> Ôn tập</Link></div>
  </>
}

function KanaChart({ rows }) {
  const study = useGameStore((state) => state.study)
  const [visible, setVisible] = useState(true)
  const [selected, setSelected] = useState(rows[0].letters[0])
  const audio = useJapaneseAudio()

  function status(letter) {
    if (study.mastered[letter.id]) return 'Đã thành thạo'
    if (study.attempts[letter.id] || Object.hasOwn(study.remembered, letter.id)) return 'Đang học'
    return 'Chưa học'
  }

  return <section className="lotus-card kana-card kana-stack">
    <div className="kana-section-title"><h2>Bảng chữ cái</h2><label><input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)} /> Hiện Romaji</label></div>
    <div className="kana-chart">
      {rows.map((row) => <div key={row.id} className="kana-chart-row">
        <span>{row.title}</span>
        <div>{row.letters.map((letter) => <button key={letter.id} type="button" aria-pressed={selected.id === letter.id}
          data-study={status(letter)} aria-label={letter.symbol + ' · ' + status(letter)} onClick={() => setSelected(letter)}>
          <strong lang="ja">{letter.symbol}</strong>{visible && <small>{letter.romaji}</small>}
        </button>)}</div>
      </div>)}
    </div>
    <div className="kana-detail">
      <strong lang="ja">{selected.symbol}</strong>
      <div><b>{selected.romaji}</b><p>{status(selected)}</p></div>
      <button type="button" disabled={!audio.available} onClick={() => audio.speak(selected)}><Volume2 size={17} /> Nghe phát âm</button>
    </div>
    {!audio.available && <p>Thiết bị này chưa có giọng đọc tiếng Nhật.</p>}
    {audio.message && <p role="status">{audio.message}</p>}
  </section>
}

function LessonList({ alphabet }) {
  const study = useGameStore((state) => state.study)
  return <ol className="kana-lesson-list">
    {lessonsByAlphabet[alphabet].map((lesson, index) => {
      const open = isUnlocked(study, alphabet, index)
      const contents = <><span>Bài {lesson.number} · {lesson.title}</span><small lang="ja">{lesson.letters.map((letter) => letter.symbol).join(' ')}</small>
        {study.completed[lesson.id] ? <Check size={17} aria-label="Đã hoàn thành" /> : open ? <ArrowRight size={17} /> : <Lock size={17} aria-label="Chưa mở khóa" />}</>
      return <li key={lesson.id}>{open ? <Link className="kana-button" to={base + '/' + alphabet + '/lesson/' + lesson.number}>{contents}</Link> : <span className="kana-locked">{contents}</span>}</li>
    })}
  </ol>
}

function Alphabet() {
  const { alphabet } = useParams()
  if (!Object.hasOwn(alphabets, alphabet)) return <Navigate to={base} replace />
  const list = lessonsByAlphabet[alphabet]
  return <>
    <Heading title={alphabets[alphabet]} description="Chọn một hàng chữ hoặc tiếp tục theo thứ tự bài học." back={base} />
    <KanaChart rows={list} key={alphabet} />
    <section className="lotus-card kana-card kana-stack">
      <h2>Bài học</h2>
      <LessonList alphabet={alphabet} />
    </section>
    <section className="lotus-card kana-card kana-stack">
      <h2>Luyện cả bảng</h2>
      <div className="kana-actions">
        {modes.map(([id, label, Icon]) => <Link key={id} className="kana-button" to={base + '/' + alphabet + '/practice/' + id}><Icon size={16} /> {label}</Link>)}
        <Link className="kana-button" to={base + '/review'}><RotateCcw size={16} /> Ôn tập</Link>
      </div>
    </section>
  </>
}

function LessonBody({ lesson }) {
  const [mode, setMode] = useState('learn')
  const [exam, setExam] = useState('write')
  const openLesson = useGameStore((state) => state.openKanaLesson)
  const result = useGameStore((state) => state.study.results[lesson.id])
  const mastered = useGameStore((state) => state.study.completed[lesson.id])
  const alphabet = lesson.letters[0].alphabet
  const steps = [['learn', 'Làm quen'], ['flash', 'Luyện ghi nhớ'], ['exam', 'Kiểm tra cuối bài']]

  useEffect(() => { openLesson(lesson.id) }, [lesson.id, openLesson])

  return <>
    <Heading title={'Bài ' + lesson.number + ' · ' + lesson.title} description={alphabets[alphabet] + ' · ' + lesson.letters.length + ' chữ'} back={base + '/' + alphabet} />
    <div className="kana-actions kana-steps" aria-label="Các bước của bài học">
      {steps.map(([id, label]) => <button key={id} type="button" onClick={() => setMode(id)} aria-pressed={mode === id}>{label}</button>)}
    </div>
    {mode === 'learn' ? <>
      <KanaChart rows={[lesson]} />
      <div className="kana-actions">
        <button type="button" className="kana-primary" onClick={() => setMode('flash')}>Luyện ghi nhớ <ArrowRight size={16} /></button>
        {mastered && lesson.number < 10 && <Link className="kana-button" to={base + '/' + alphabet + '/lesson/' + (lesson.number + 1)}>Bài tiếp theo <ArrowRight size={16} /></Link>}
      </div>
    </> : <section className="lotus-card kana-card">
      {mode === 'flash' ? <>
        <Flashcards letters={lesson.letters} />
        <div className="kana-actions"><button type="button" className="kana-primary" onClick={() => setMode('exam')}>Làm bài kiểm tra <ArrowRight size={16} /></button></div>
      </> : <>
        <div className="kana-actions kana-exam-types" role="group" aria-label="Hình thức kiểm tra">
          <button type="button" aria-pressed={exam === 'write'} onClick={() => setExam('write')}><Pencil size={16} /> Viết theo mẫu</button>
          <button type="button" aria-pressed={exam === 'quiz'} onClick={() => setExam('quiz')}><Check size={16} /> Trắc nghiệm</button>
        </div>
        {exam === 'write' ? <Writing letters={lesson.letters} lessonId={lesson.id} onExit={() => setMode('learn')} /> : <>
          <p>Để đạt bài, hãy trả lời đúng toàn bộ câu hỏi ở cả hai chiều.</p>
          <Quiz letters={lesson.letters} mode="exam" lessonId={lesson.id} onExit={() => setMode('learn')} />
        </>}
        {result?.passed && lesson.number < 10 && <Link className="kana-button kana-next" to={base + '/' + alphabet + '/lesson/' + (lesson.number + 1)}>Bài tiếp theo <ArrowRight size={16} /></Link>}
      </>}
    </section>}
  </>
}

function Lesson() {
  const { alphabet, number } = useParams()
  const study = useGameStore((state) => state.study)
  const index = Number(number) - 1
  const lesson = lessonsByAlphabet[alphabet]?.[index]
  if (!Object.hasOwn(alphabets, alphabet) || !lesson || !isUnlocked(study, alphabet, index)) {
    return <Navigate to={Object.hasOwn(alphabets, alphabet) ? base + '/' + alphabet : base} replace />
  }
  return <LessonBody key={lesson.id} lesson={lesson} />
}

function Practice() {
  const { alphabet, mode } = useParams()
  const navigate = useNavigate()
  const definition = modes.find(([id]) => id === mode)
  const list = lessonsByAlphabet[alphabet]
  if (!Object.hasOwn(alphabets, alphabet) || !list || !definition) return <Navigate to={base} replace />
  const deck = list.flatMap((lesson) => lesson.letters)
  const target = base + '/' + alphabet
  const content = mode === 'flash' ? <Flashcards letters={deck} />
    : mode === 'match' ? <Matching letters={deck} />
    : mode === 'write' ? <Writing letters={deck} onExit={() => navigate(target)} />
    : <Quiz letters={deck} mode={mode} onExit={() => navigate(target)} />

  return <>
    <Heading title={definition[1]} description={alphabets[alphabet]} back={target} />
    <section className="lotus-card kana-card" key={alphabet + mode}>{content}</section>
  </>
}

const reviewOptions = [
  ['unmastered', 'Chữ chưa thành thạo'], ['mistakes', 'Chữ thường trả lời sai'],
  ['hiragana', 'Toàn bộ Hiragana'], ['katakana', 'Toàn bộ Katakana'], ['all', 'Cả hai bảng chữ cái'],
]

function Review() {
  const study = useGameStore((state) => state.study)
  const [filter, setFilter] = useState('unmastered')
  const [deck, setDeck] = useState(null)

  function start(event) {
    event.preventDefault()
    const pool = letters.filter((letter) => {
      if (filter === 'unmastered') return !study.mastered[letter.id]
      if (filter === 'mistakes') return study.attempts[letter.id]?.wrong > 0
      return filter === 'all' || letter.alphabet === filter
    })
    pool.sort((first, second) => (study.attempts[second.id]?.wrong ?? 0) - (study.attempts[first.id]?.wrong ?? 0))
    // Keep error-focused rounds brief while the full-alphabet choices cover the entire selection.
    setDeck(filter === 'mistakes' || filter === 'unmastered' ? pool.slice(0, 12) : pool)
  }

  return <>
    <Heading title="Ôn tập" description="Luyện lại các chữ bạn hay nhầm hoặc ôn theo bảng chữ cái." back={base} />
    <section className="lotus-card kana-card">
      {deck?.length ? <Quiz letters={deck} onExit={() => setDeck(null)} /> : <form className="kana-stack" onSubmit={start}>
        <label>Phạm vi ôn tập <select value={filter} onChange={(event) => setFilter(event.target.value)}>
          {reviewOptions.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select></label>
        {deck?.length === 0 && <p role="status">Chưa có chữ nào trong nhóm này.</p>}
        <div className="kana-actions"><button type="submit" className="kana-primary"><BookOpen size={17} /> Bắt đầu ôn tập</button></div>
      </form>}
    </section>
  </>
}

export default function StudyCenter() {
  return <div className="kana">
    <Routes>
      <Route index element={<Center />} />
      <Route path="review" element={<Review />} />
      <Route path=":alphabet" element={<Alphabet />} />
      <Route path=":alphabet/lesson/:number" element={<Lesson />} />
      <Route path=":alphabet/practice/:mode" element={<Practice />} />
      <Route path="*" element={<Navigate to={base} replace />} />
    </Routes>
  </div>
}
