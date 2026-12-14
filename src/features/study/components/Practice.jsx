import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, RotateCcw, Shuffle, Volume2 } from 'lucide-react'
import { alphabets } from '../../../../shared/features/study/data/kana.js'
import { useJapaneseAudio } from '../hooks/useJapaneseAudio.js'
import { makeQuestions, shuffle } from '../utils/questions.js'
import { useGameStore } from '../../../stores/gameStore.js'

export function Progress({ value, max, label }) {
  return <div className="kana-progress"><div><span>{label}</span><strong>{value}/{max}</strong></div><progress value={value} max={max} aria-label={label} /></div>
}

export function Flashcards({ letters }) {
  const [deck, setDeck] = useState(letters)
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const remembered = useGameStore((state) => state.study.remembered)
  const remember = useGameStore((state) => state.rememberKana)
  const audio = useJapaneseAudio()
  const letter = deck[index]

  function move(next) {
    setIndex(next)
    setFlipped(false)
  }

  return <div className="kana-stack">
    <Progress value={index + 1} max={deck.length} label="Thẻ ghi nhớ" />
    <button type="button" className="kana-flash" onClick={() => setFlipped(!flipped)} aria-pressed={flipped}>
      <span>{flipped ? 'Romaji' : alphabets[letter.alphabet]}</span>
      <strong key={String(flipped)} lang={flipped ? undefined : 'ja'}>{flipped ? letter.romaji : letter.symbol}</strong>
      <small>{remembered[letter.id] === true ? 'Đã nhớ' : remembered[letter.id] === false ? 'Chưa nhớ' : 'Nhấp để lật thẻ'}</small>
    </button>
    <div className="kana-actions">
      <button type="button" disabled={index === 0} onClick={() => move(index - 1)}><ArrowLeft size={16} /> Thẻ trước</button>
      <button type="button" disabled={index === deck.length - 1} onClick={() => move(index + 1)}>Thẻ sau <ArrowRight size={16} /></button>
      <button type="button" onClick={() => { setDeck(shuffle(deck)); move(0) }}><Shuffle size={16} /> Xáo trộn</button>
      <button type="button" onClick={() => audio.speak(letter)} disabled={!audio.available}><Volume2 size={16} /> Phát âm</button>
    </div>
    {!audio.available && <p>Thiết bị này chưa có giọng đọc tiếng Nhật.</p>}
    {audio.message && <p role="status">{audio.message}</p>}
    <div className="kana-actions">
      <button type="button" onClick={() => remember(letter.id, true)}><Check size={16} /> Đã nhớ</button>
      <button type="button" onClick={() => remember(letter.id, false)}>Chưa nhớ</button>
    </div>
  </div>
}

export function Quiz({ letters, mode = 'quiz', lessonId, onExit }) {
  const [questions, setQuestions] = useState(() => makeQuestions(letters, mode))
  const [answers, setAnswers] = useState([])
  const [index, setIndex] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [listening, setListening] = useState(false)
  const locked = useRef(false)
  const audio = useJapaneseAudio()
  const record = useGameStore((state) => state.recordKanaAnswer)
  const submit = useGameStore((state) => state.submitKanaExam)
  const question = questions[index]
  const selected = answers[index]
  const right = answers.filter((answer, position) => answer.value === questions[position].answer).length
  const wrong = completed ? [...new Set(answers.flatMap((answer, position) => answer.value === questions[position].answer ? [] : [questions[position].letter]))] : []
  const isExam = mode === 'exam'
  const isListening = mode === 'listen'

  function choose(value) {
    if (locked.current) return
    locked.current = true
    const answer = { id: question.letter.id, direction: question.direction, value }
    setAnswers([...answers, answer])
    record(answer.id, value === question.answer)
  }

  async function advance() {
    if (!selected) return
    if (index === questions.length - 1) {
      if (isExam && await submit(lessonId, answers) === null) return
      setCompleted(true)
    } else {
      locked.current = false
      setIndex(index + 1)
      if (isListening) audio.speak(questions[index + 1].letter)
    }
  }

  function retry() {
    setQuestions(makeQuestions(letters, mode))
    setAnswers([])
    setIndex(0)
    setCompleted(false)
    setListening(false)
    locked.current = false
  }

  if (completed) {
    const perfect = right === questions.length
    return <section className="kana-result" aria-live="polite">
      <h2>{isExam && perfect ? 'Chúc mừng, bạn đã hoàn thành bài!' : 'Kết quả luyện tập'}</h2>
      <p>Bạn trả lời đúng {right}/{questions.length} câu.</p>
      {isExam && !perfect && <p>Cần trả lời đúng toàn bộ để xác nhận thành thạo.</p>}
      {wrong.length > 0 && <p>Chữ cần ôn <strong lang="ja">{wrong.map((letter) => letter.symbol).join(' · ')}</strong></p>}
      <div className="kana-actions"><button type="button" onClick={retry}><RotateCcw size={16} /> Làm lại</button><button type="button" className="kana-primary" onClick={onExit}>Quay lại bài học</button></div>
    </section>
  }

  if (isListening && (!audio.available || !listening)) {
    return <div className="kana-stack">
      <p>{audio.available ? 'Nghe một âm rồi chọn chữ Kana tương ứng.' : 'Thiết bị này chưa có giọng đọc tiếng Nhật. Bạn có thể bỏ qua phần luyện nghe.'}</p>
      <div className="kana-actions">
        <button type="button" className="kana-primary" disabled={!audio.available} onClick={() => { setListening(true); audio.speak(question.letter) }}><Volume2 size={18} /> Bắt đầu nghe</button>
        <button type="button" onClick={onExit}>Quay lại</button>
      </div>
    </div>
  }

  return <div className="kana-stack">
    <Progress value={answers.length} max={questions.length} label="Số câu đã trả lời" />
    <div className="kana-prompt" key={index}>
      <span>Câu {index + 1} · {alphabets[question.letter.alphabet]} · {right} đúng</span>
      {isListening ? <div className="kana-actions">
        <button type="button" onClick={() => audio.speak(question.letter)}><Volume2 size={19} /> Nghe lại</button>
        <button type="button" onClick={() => audio.speak(question.letter, true)}>Nghe chậm</button>
      </div> : <strong lang={question.direction === 'romaji' ? 'ja' : undefined}>{question.direction === 'romaji' ? question.letter.symbol : question.letter.romaji}</strong>}
      {audio.message && <p role="status">{audio.message} <button type="button" onClick={onExit}>Bỏ qua luyện nghe</button></p>}
    </div>
    <div className="kana-options">
      {question.options.map((option) => <button key={option} type="button" disabled={Boolean(selected)}
        lang={question.direction === 'kana' ? 'ja' : undefined}
        data-result={selected ? option === question.answer ? 'correct' : option === selected.value ? 'wrong' : undefined : undefined}
        onClick={() => choose(option)}>{option}</button>)}
    </div>
    {selected && <div className="kana-actions">
      <p role="status">{selected.value === question.answer ? 'Đúng rồi!' : 'Đáp án đúng là ' + question.answer + '.'}</p>
      <button className="kana-primary" type="button" onClick={advance}>{index === questions.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo'} <ArrowRight size={16} /></button>
    </div>}
  </div>
}

function buildRound(letters) {
  // A matching board must have only one card for each pronunciation.
  const unique = [...new Map(shuffle(letters).map((letter) => [letter.romaji, letter])).values()].slice(0, 6)
  return { symbols: shuffle(unique), readings: shuffle(unique) }
}

export function Matching({ letters }) {
  const [round, setRound] = useState(() => buildRound(letters))
  const [first, setFirst] = useState(null)
  const [matched, setMatched] = useState([])
  const [misses, setMisses] = useState(0)
  const [wrong, setWrong] = useState(null)
  const [time, setTime] = useState(0)
  const start = useRef(null)
  const record = useGameStore((state) => state.recordKanaAnswer)
  const done = matched.length === round.symbols.length

  function select(side, letter, timeStamp) {
    start.current ??= timeStamp
    setWrong(null)
    if (!first || first.side === side) {
      setFirst(first?.id === letter.id && first.side === side ? null : { side, id: letter.id })
      return
    }
    const correct = first.id === letter.id
    record(side === 'symbols' ? letter.id : first.id, correct)
    setFirst(null)
    if (correct) {
      setMatched([...matched, letter.id])
      if (matched.length + 1 === round.symbols.length) setTime(Math.floor((timeStamp - start.current) / 1000))
    } else {
      setWrong({ side, id: letter.id, attempt: misses + 1 })
      setMisses(misses + 1)
    }
  }

  return <div className="kana-stack">
    <p role="status">{matched.length}/{round.symbols.length} cặp · {misses} lần ghép sai{done && ' · ' + time + ' giây'}</p>
    <div className="kana-match">
      {['symbols', 'readings'].map((side) => <div key={side}>
        {round[side].map((letter) => <button key={letter.id + (wrong?.side === side && wrong.id === letter.id ? '-' + wrong.attempt : '')} type="button"
          disabled={matched.includes(letter.id)} aria-pressed={first?.id === letter.id && first.side === side}
          data-result={matched.includes(letter.id) ? 'correct' : wrong?.side === side && wrong.id === letter.id ? 'wrong' : undefined}
          onClick={(event) => select(side, letter, event.timeStamp)}>{side === 'symbols' ? <span lang="ja">{letter.symbol}</span> : letter.romaji}</button>)}
      </div>)}
    </div>
    <div className="kana-actions"><button type="button" onClick={() => {
      start.current = null
      setRound(buildRound(letters))
      setMatched([])
      setFirst(null)
      setWrong(null)
      setMisses(0)
    }}><RotateCcw size={16} /> Chơi lại</button></div>
  </div>
}
