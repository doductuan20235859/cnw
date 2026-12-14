import { useEffect, useRef, useState } from 'react'
import { interpolate, stands } from './paths.js'

// Ambient steps are visual only. They never run a service or advance a turn.
const routes = {
  room: [[42,97], [43,71], [58,69], [70,68], [58,69], [43,71], [34,70], [43,71]],
  park: [[50,79], [48,73], [37,70], [48,73], [50,79], [53,72], [62,68], [53,72], [50,79]],
  alley: [[48,62], [48,44], [48,62], [47,69], [48,62]],
}

export function useStroll(place, paused) {
  const [sprite,setSprite] = useState(null)
  const last = useRef(null)
  useEffect(()=>{
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf, timer
    const points = routes[place]
    const arriving = !last.current && place==='room'
    let i = place==='room' ? (arriving?1:2) : 1
    let from = last.current?.place===place ? last.current.at : stands[place]
    if (arriving) from = points[0]
    if (place==='room' && from[1]>74) i=1
    const returning = last.current?.place===place ? [...(last.current.returnPath || [])] : []
    function step() {
      const retracing = returning.length>0
      const to = retracing ? returning[0] : points[i]
      const duration = Math.max(350,Math.hypot((to[0]-from[0])*1.5,to[1]-from[1])*(retracing?27:57))
      const start = performance.now()
      function draw(now) {
        const progress = Math.min(1,Math.max(0,now-start)/duration)
        const next = {place,...interpolate([from,to],progress),pose:'walk'}
        if (retracing) {
          if (progress===1) {
            from = to
            returning.shift()
            if (returning.length) raf = requestAnimationFrame(step)
            else {
              next.pose = 'idle'
              next.facing = 'front'
              timer = setTimeout(step,2600)
            }
          } else raf = requestAnimationFrame(draw)
          next.returnPath = [...returning]
        } else if (progress===1) {
          from = to
          const pause = i===points.length-1 || (place==='room' && [1,3,6].includes(i)) || (place!=='room' && i%2===1)
          i = i===points.length-1 ? (place==='room'?2:1) : i+1
          if (pause) {
            next.pose = 'idle'
            next.facing = 'front'
            timer = setTimeout(step,3200)
          } else raf = requestAnimationFrame(step)
        } else raf = requestAnimationFrame(draw)
        last.current = next
        setSprite(next)
      }
      raf = requestAnimationFrame(draw)
    }
    timer = setTimeout(step,arriving ? 0 : returning.length ? 350 : 2300)
    return ()=>{ clearTimeout(timer); cancelAnimationFrame(raf) }
  },[place,paused])
  function reset() {
    setSprite(null)
    last.current = {place,at:stands[place]}
  }
  function stopAt(targets) {
    const [at,...waypoints] = targets.toReversed()
    last.current = {place,at,pose:'idle',facing:'back',returnPath:[...waypoints,stands[place]]}
    setSprite(last.current)
  }
  const current = sprite?.place===place ? sprite : null
  return { sprite:paused && current ? {...current,pose:'idle'} : current,reset,stopAt }
}
