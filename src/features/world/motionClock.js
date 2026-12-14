// Only visual time pauses. Shift deadlines and cooldowns use the game clock.
export function visibleDelay(ms, callback) {
  let timer, start, remaining=ms
  function stop() {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange',update)
  }
  function update() {
    if (document.hidden) {
      clearTimeout(timer)
      if (start!=null) remaining=Math.max(0,remaining-(performance.now()-start))
      start=null
    } else {
      start=performance.now()
      timer=setTimeout(()=>{ stop(); callback() },remaining)
    }
  }
  document.addEventListener('visibilitychange',update)
  update()
  return stop
}

// Carry the fractional refresh interval across ticks (e.g. 60 FPS on 144 Hz).
// Sample by elapsed time, never by counting rendered frames.
export function playFrames(duration, fps, render, done) {
  const interval=1000/fps
  let raf, last, elapsed=0, next=interval
  function stop() {
    cancelAnimationFrame(raf)
    document.removeEventListener('visibilitychange',visibility)
  }
  function draw(now) {
    elapsed+=Math.max(0,now-last)
    last=now
    if (elapsed>=duration) {
      stop()
      render(1)
      done()
      return
    }
    if (elapsed+.5>=next) {
      next=(Math.floor((elapsed+.5)/interval)+1)*interval
      render(elapsed/duration)
    }
    raf=requestAnimationFrame(draw)
  }
  function visibility() {
    cancelAnimationFrame(raf)
    if (!document.hidden) {
      last=performance.now()
      raf=requestAnimationFrame(draw)
    }
  }
  document.addEventListener('visibilitychange',visibility)
  visibility()
  return stop
}
