import { directions, kanaById, lessonById, lessonsByAlphabet } from './data/kana.js'

export const initialStudy = { completed: {}, mastered: {}, attempts: {}, remembered: {}, results: {}, recent: null }

export function isUnlocked(study, alphabet, index) {
  const list = lessonsByAlphabet[alphabet]
  return Boolean(list?.[index]) && (index === 0 || Boolean(study.completed[list[index - 1].id]))
}

export function japanesePoints(study) {
  return Object.keys(study.mastered).length
}

export function gradeLesson(study, lessonId, answers, mode = 'quiz') {
  const lesson = Object.hasOwn(lessonById, lessonId) ? lessonById[lessonId] : null
  if (!lesson || !isUnlocked(study, lesson.letters[0].alphabet, lesson.number - 1)) return study
  const required = mode === 'write' ? ['write'] : directions
  const keys = new Set(lesson.letters.flatMap((letter) => required.map((direction) => letter.id + ':' + direction)))
  if (answers.length !== keys.size || !answers.every(({ id, direction }) => keys.delete(id + ':' + direction))) return study

  const missed = [...new Set(answers.filter(({ id, direction, value }) => {
    const letter = kanaById[id]
    return value !== (direction === 'romaji' ? letter.romaji : letter.symbol)
  }).map(({ id }) => id))]
  const passed = missed.length === 0
  const results = { ...study.results, [lessonId]: { passed, missed } }
  if (!passed || study.completed[lessonId]) return { ...study, results }

  const mastered = { ...study.mastered }
  for (const letter of lesson.letters) mastered[letter.id] = true
  return { ...study, completed: { ...study.completed, [lessonId]: true }, mastered, results }
}

export function recordAttempt(study, id, correct) {
  if (!Object.hasOwn(kanaById, id)) return study
  const result = study.attempts[id] ?? { right: 0, wrong: 0 }
  const key = correct ? 'right' : 'wrong'
  return { ...study, attempts: { ...study.attempts, [id]: { ...result, [key]: result[key] + 1 } } }
}
