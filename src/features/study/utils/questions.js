import { directions, lessonsByAlphabet } from '../../../../shared/features/study/data/kana.js'

export function shuffle(items) {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index--) {
    const next = Math.floor(Math.random() * (index + 1))
    const item = shuffled[index]
    shuffled[index] = shuffled[next]
    shuffled[next] = item
  }
  return shuffled
}

export function makeQuestions(letters, mode) {
  return shuffle(letters.flatMap((letter, index) => {
    const formats = mode === 'exam' ? directions : [mode === 'listen' || index % 2 ? 'kana' : 'romaji']
    return formats.map((direction) => {
      const field = direction === 'romaji' ? 'romaji' : 'symbol'
      const answer = letter[field]
      const other = lessonsByAlphabet[letter.alphabet].flatMap((lesson) => lesson.letters)
        .filter((entry) => entry[field] !== answer)
      const options = shuffle([answer, ...shuffle(other).slice(0, 3).map((entry) => entry[field])])
      return { letter, direction, options, answer }
    })
  }))
}
