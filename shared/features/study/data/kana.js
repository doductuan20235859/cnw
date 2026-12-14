export const alphabets = { hiragana: 'Hiragana', katakana: 'Katakana' }

const rows = [
  ['Nguyên âm', 'あいうえお', 'アイウエオ', 'a i u e o'],
  ['Hàng K', 'かきくけこ', 'カキクケコ', 'ka ki ku ke ko'],
  ['Hàng S', 'さしすせそ', 'サシスセソ', 'sa shi su se so'],
  ['Hàng T', 'たちつてと', 'タチツテト', 'ta chi tsu te to'],
  ['Hàng N', 'なにぬねの', 'ナニヌネノ', 'na ni nu ne no'],
  ['Hàng H', 'はひふへほ', 'ハヒフヘホ', 'ha hi fu he ho'],
  ['Hàng M', 'まみむめも', 'マミムメモ', 'ma mi mu me mo'],
  ['Hàng Y', 'やゆよ', 'ヤユヨ', 'ya yu yo'],
  ['Hàng R', 'らりるれろ', 'ラリルレロ', 'ra ri ru re ro'],
  ['Hàng W và N', 'わをん', 'ワヲン', 'wa wo n'],
]

export const lessonsByAlphabet = Object.fromEntries(Object.keys(alphabets).map((alphabet, scriptIndex) => [
  alphabet,
  rows.map(([title, ...row], index) => ({
    id: alphabet + '-' + (index + 1),
    number: index + 1,
    title,
    letters: [...row[scriptIndex]].map((symbol, position) => {
      const romaji = row[2].split(' ')[position]
      return { id: alphabet + '-' + romaji, symbol, romaji, alphabet, row: title, audioText: symbol }
    }),
  })),
]))

export const lessons = Object.values(lessonsByAlphabet).flat()
export const letters = lessons.flatMap((lesson) => lesson.letters)
export const kanaById = Object.fromEntries(letters.map((letter) => [letter.id, letter]))
export const lessonById = Object.fromEntries(lessons.map((lesson) => [lesson.id, lesson]))
export const directions = ['romaji', 'kana']
