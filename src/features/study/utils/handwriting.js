import { env, InferenceSession, Tensor } from 'onnxruntime-web/wasm'
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url'

env.wasm.numThreads = 1
env.wasm.wasmPaths = { wasm: new URL(wasmUrl, location.href).href }

const folder = '/models/kana/'
let loading

async function loadRecognizer() {
  const response = await fetch(folder + 'labels.txt')
  if (!response.ok) throw new Error('Cannot load handwriting labels')
  const labels = [...(await response.text()).trim()]
  if (labels.length !== 3082) throw new Error('Invalid handwriting labels')
  const session = await InferenceSession.create(folder + 'model.fp16.onnx', { executionProviders: ['wasm'] })
  return { session, labels }
}

export function prepareRecognizer() {
  loading ??= loadRecognizer().catch((error) => {
    loading = null
    throw error
  })
  return loading
}

// The model crops and centers the glyph internally. Only the player's ink
// contributes to the alpha channel, never the guide shown below the canvas.
function readInk(canvas) {
  const size = 128
  const sample = document.createElement('canvas')
  sample.width = sample.height = size
  const context = sample.getContext('2d')
  context.drawImage(canvas, 0, 0, size, size)
  const rgba = context.getImageData(0, 0, size, size).data
  const ink = new Float32Array(size * size)
  let area = 0
  for (let i = 0; i < ink.length; i++) {
    ink[i] = rgba[4 * i + 3]
    area += ink[i] / 255
  }
  if (area < 65 || area > size * size * 0.4) return null
  return ink
}

// Check both directions so one traced stroke or extra scribbling cannot
// stand in for a complete character. Allow about 3% positional drift.
function coverage(source, target) {
  let covered = 0
  let count = 0
  for (let i = 0; i < source.length; i++) {
    if (source[i] < 128) continue
    count++
    const x = i % 128
    const y = Math.floor(i / 128)
    search: for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (x + dx < 0 || x + dx >= 128 || dx * dx + dy * dy > 16) continue
        if (target[(y + dy) * 128 + x + dx] >= 128) {
          covered++
          break search
        }
      }
    }
  }
  return count ? covered / count : 0
}

// These characters can have the same shape in isolation. Use the script of
// the lesson to interpret them before comparing with the requested letter.
const equivalents = {
  hiragana: { ヘ: 'へ', リ: 'り', キ: 'き' },
  katakana: { へ: 'ヘ', り: 'リ', 夕: 'タ', 二: 'ニ', 工: 'エ', 力: 'カ', 口: 'ロ', 千: 'チ' },
}

export async function recognize(canvas, letter, guide) {
  const ink = readInk(canvas)
  if (!ink) return { status: 'unclear' }
  const input = new Tensor('float32', ink, [1, 1, 128, 128])
  const { session, labels } = await prepareRecognizer()
  const { logits } = await session.run({ input })
  const scores = new Map()
  const peak = Math.max(...logits.data)
  let total = 0
  for (const [index, logit] of logits.data.entries()) {
    const symbol = equivalents[letter.alphabet][labels[index]] ?? labels[index]
    const score = Math.exp(logit - peak)
    total += score
    scores.set(symbol, (scores.get(symbol) ?? 0) + score)
  }
  const [best, second] = [...scores].sort((a, b) => b[1] - a[1])
  const [symbol, score] = best
  // Allow close calls, but never accept a remote guess from a scribble.
  if (symbol === letter.symbol && score / total >= 0.2) return { status: 'correct' }
  if (second[0] === letter.symbol && second[1] >= score * 0.55 && second[1] / total >= 0.16) {
    return { status: 'correct' }
  }
  const template = readInk(guide)
  if (template && coverage(ink, template) >= 0.93 && coverage(template, ink) >= 0.93) {
    return { status: 'correct' }
  }
  if (score / total < 0.55) return { status: 'unclear' }
  return { status: 'wrong', symbol }
}
