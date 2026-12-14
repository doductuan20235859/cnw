import { useEffect, useRef } from 'react'
import walkSheet from '../../../library/pulse-everyday-streets-16x16/npc/npc1_right_sheet.png'
import { roots } from '../../../shared/features/job/lotusRules.js'

const W = 272
const H = 110
const duration = { approach: 1050, pull: 1750 }
const clamp = (n) => Math.max(0, Math.min(1, n))
const mix = (a, b, t) => a + (b - a) * t

function paintScene(ctx, frame) {
  const { progress, phase, type, sprite } = frame
  function box(x, y, w, h, color) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }
  function line(x, y, endX, endY, weight, color) {
    const steps = Math.ceil(Math.max(Math.abs(endX - x), Math.abs(endY - y), 1))
    for (let i = 0; i <= steps; i++) box(mix(x, endX, i / steps), mix(y, endY, i / steps), weight, weight, color)
  }
  function lotus(x, y, flower) {
    box(x - 6, y, 13, 2, '#436b50')
    box(x - 5, y - 2, 10, 2, '#86aa62')
    box(x - 3, y - 3, 5, 1, '#a8bb76')
    if (flower) {
      box(x, y - 7, 1, 7, '#648655')
      box(x - 3, y - 9, 7, 2, '#cc7485')
      box(x - 2, y - 11, 2, 3, '#ffd5cc')
      box(x + 1, y - 10, 2, 2, '#f6a9a7')
    }
  }

  box(0, 0, W, H, '#f3d7a4')
  box(192, 6, 14, 12, '#ffe9bd')
  for (let x = 0; x < W; x += 4) {
    const ridge = 18 + Math.round(6 * Math.sin(x / 20) + 4 * Math.sin(x / 37))
    box(x, ridge, 4, 35, '#91a58b')
    box(x, 29 + Math.round(4 * Math.sin(x / 13)), 4, 18, '#658365')
  }
  box(0, 39, W, 7, '#a5b269')
  box(0, 45, W, 5, '#927645')
  box(0, 50, W, 60, '#65938a')
  for (let i = 0; i < 82; i++) {
    const x = (i * 47 + 9) % W
    const y = 51 + (i * 31) % 59
    box(x, y, 2 + i % 8, 1, i % 3 ? '#87ada0' : '#547d70')
  }
  for (let i = 0; i < 11; i++) lotus((i * 43) % W, 51 + i % 3, i % 3 === 0)
  for (let i = 0; i < 7; i++) lotus((i * 71 + 16) % W, 100 + i % 6, i % 3 === 1)

  const tx = 148
  const ty = 78
  const run = phase === 'approach'
  const pulling = phase === 'pull' || phase === 'result'
  const lift = pulling ? clamp((progress - 0.44) / 0.35) : 0
  const bend = pulling ? clamp(progress / 0.3) * (1 - lift) : 0
  const x = run ? mix(18, tx - 13, progress) : tx - 13
  const y = run ? mix(61, ty, progress) : ty
  const bob = run ? Math.round(Math.sin(progress * Math.PI * 14) * 1.3) : 0
  box(x - 6, y + 1, 17, 2, '#497267')
  const stride = run ? Math.floor(progress * 14) % 4 : 0
  if (sprite.complete && sprite.naturalWidth > 0) {
    const sw = sprite.naturalWidth / 4
    const sh = sprite.naturalHeight
    const upper = Math.round(sh * 0.64)
    ctx.drawImage(sprite, stride * sw, upper, sw, sh - upper, Math.round(x - 15), Math.round(y - 11 + bob), 32, 12)
    ctx.drawImage(sprite, stride * sw, 0, sw, upper, Math.round(x - 15 + bend * 5), Math.round(y - 31 + bend * 10 + bob), 32, 21 - Math.round(bend * 3))
  }

  if (!pulling || progress < 0.44) lotus(tx + 3, ty, true)
  if (pulling) {
    const reach = clamp(progress / 0.32)
    const handX = mix(x + 3, tx, reach)
    const handY = mix(y - 13, ty - 1, reach) - lift * 21
    line(x + 4 + bend * 2, y - 16 + bend * 7, handX - 3, handY, 3, '#33616a')
    box(handX - 2, handY, 4, 3, '#bd8c62')
    if (progress >= 0.44) {
      const rootY = Math.round(ty - lift * 21)
      const colors = ['#e6c596', '#e9c29a', '#eed2a3', '#edc288', '#ffd066', '#e6b5ef']
      const size = type === 0 ? 6 : type === 3 ? 11 : 8
      for (let i = 0; i < 3; i++) {
        box(tx + 1 + i * (size - 2), rootY - 1 + i, size, 5, '#987347')
        box(tx + 2 + i * (size - 2), rootY - 2 + i, size - 2, 5, colors[type])
      }
      box(tx + size * 3 - 6, rootY + 1, 1, 1, '#8d6748')
      box(tx + size * 3 - 7, rootY + 3, 1, 1, '#8d6748')
      const splash = clamp((progress - 0.44) / 0.36)
      if (splash < 1) for (let i = 0; i < 8; i++) {
        const dx = (i - 3.5) * 6 * splash
        box(tx + dx, ty - Math.sin(splash * Math.PI) * (7 + i % 4 * 3), 2, 2, i % 2 ? '#d4e2ce' : '#947957')
      }
    }
  }
  box(x - 8, y + 2, 8, 1, '#b6cdb1')
  box(x + 2, y + 3, 10, 1, '#aac4ab')
}

export default function HarvestScene({ phase, type, onDone }) {
  const canvas = useRef(null)
  const done = useRef(onDone)
  useEffect(() => { done.current = onDone }, [onDone])
  useEffect(() => {
    const ctx = canvas.current.getContext('2d')
    const animated = Object.hasOwn(duration, phase)
    if (!ctx) {
      if (animated) done.current()
      return
    }
    const sprite = new Image()
    let active = true
    let frame
    function start() {
      if (!active) return
      ctx.imageSmoothingEnabled = false
      if (!animated || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        paintScene(ctx, { phase, type, sprite, progress: 1 })
        if (animated) done.current()
        return
      }
      let startTime
      function draw(now) {
        startTime ??= now
        const progress = clamp((now - startTime) / duration[phase])
        paintScene(ctx, { phase, type, sprite, progress })
        if (progress < 1) frame = requestAnimationFrame(draw)
        else done.current()
      }
      frame = requestAnimationFrame(draw)
    }
    sprite.onload = start
    sprite.onerror = () => { if (active && animated) done.current() }
    sprite.src = walkSheet
    return () => { active = false; cancelAnimationFrame(frame) }
  }, [phase, type])

  const label = phase === 'approach' ? 'Đang chạy ra ruộng' : phase === 'pull' ? 'Đang vớt ' + roots[type].name.toLowerCase()
    : phase === 'result' ? 'Đã vớt ' + roots[type].name.toLowerCase() : 'Nhân vật đang đứng bên khóm sen'
  return <div className="harvest-scene">
    <canvas ref={canvas} width={W} height={H} aria-label={label} role="img" />
    {Object.hasOwn(duration, phase) && <div className="farm-row"><strong role="status">{label}…</strong><button type="button" onClick={onDone}>Bỏ qua hoạt cảnh</button></div>}
  </div>
}
