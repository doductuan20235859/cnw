import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../stores/gameStore.js'
import { useStroll } from './useStroll.js'
import { busy } from '../journey/rules.js'
import { activityPath, changes, checkActivity, currentPlace, interpolate, perform, places, stands, travelPath } from './paths.js'
import alley from '../../../map/11-residential-alley.png'
import park from '../../../map/07-neighborhood-park.png'

export const art = { room:'/assets/home/room.png', alley, park }
const state = useGameStore.getState

function preload(place) {
  const image = new Image()
  image.src = art[place]
  return image.decode()
}

export function useMotion(closePanel, paused) {
  const [frame, setFrame] = useState(null)
  const [message, setMessage] = useState(null)
  const active = useRef(null)
  const place = useGameStore(s => currentPlace(s.run))
  const stroll = useStroll(place, !!(paused || frame || message))

  useEffect(()=>() => {
    active.current?.stop()
    active.current = null
  },[])
  useEffect(()=>{
    if (!message || message.dialogue) return
    const timer = setTimeout(()=>setMessage(null), 3600)
    return ()=>clearTimeout(timer)
  },[message])

  function end(job, result) {
    if (active.current !== job) return
    active.current = null
    job.stop()
    setFrame(null)
    if (result) setMessage(result)
  }

  function begin(label, destination) {
    if (active.current || busy(state())) return
    closePanel()
    setMessage(null)
    const job = {
      origin:stroll.sprite?.at || stands[place], returnPath:stroll.sprite?.returnPath,
      label, destination, seq:state().run.seq, stop:()=>{},
      reduced:window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    }
    active.current = job
    stroll.reset()
    setFrame({ place, at:job.origin, label })
    return job
  }

  // Only one animation can own the character. Cancelling resolves its pending step.
  function animate(job, scene, points, duration, pose) {
    if (active.current !== job || !points) return Promise.resolve()
    return new Promise(resolve=>{
      const start = performance.now()
      let raf
      job.stop = () => { cancelAnimationFrame(raf); resolve() }
      function draw(now) {
        if (active.current !== job) return resolve()
        const t = job.reduced ? 1 : Math.min(1, Math.max(0,now-start)/duration)
        const sprite = pose ? { at:points[0], pose } : { ...interpolate(points,t), pose:'walk' }
        setFrame({ place:scene, ...sprite, label:job.label, committed:job.committed })
        if (t === 1) resolve()
        else raf = requestAnimationFrame(draw)
      }
      draw(start)
    })
  }

  async function go(destination) {
    const path = travelPath(place,destination)
    if (!path.length) return
    const job = begin('Đến ' + places[destination], destination)
    if (!job) return
    function unavailable() {
      if (active.current !== job) return
      // Always allow the return journey, even if an outdoor image is offline.
      if (destination==='room') {
        state().arrive('room',job.seq)
        end(job,{ text:'Đã về phòng. Bỏ qua cảnh không tải được.' })
      } else end(job,{ error:true, text:'Không tải được cảnh. Bạn vẫn ở ' + places[place] + '.' })
    }
    const timeout = setTimeout(unavailable,9000)
    job.stop = ()=>clearTimeout(timeout)
    try {
      await Promise.all(path.map(step=>preload(step.place)))
    } catch {
      unavailable()
      return
    } finally {
      clearTimeout(timeout)
    }
    if (active.current !== job) return
    job.ready = true
    path[0].points = fromHere(job,path[0].points)
    for (const step of path) {
      if (job.skip) break
      await animate(job,step.place,step.points,step.duration)
    }
    if (active.current !== job) return
    state().arrive(destination,job.seq)
    end(job)
  }

  function fromHere(job,points) {
    if (!points) return points
    const [x,y] = job.origin
    if (job.returnPath?.length) return [job.origin,...job.returnPath,...points.slice(1)]
    if (Math.hypot(x-points[0][0],y-points[0][1])<1) return points
    // Use the clear aisle between the desk and dining table.
    const via = place==='park' ? [[50,73]] : []
    return [job.origin,...via,...points]
  }

  async function visit(item, onArrival) {
    const job = begin('Đến ' + item.name.toLowerCase())
    if (!job) return
    const left = [[36,70],[36,54],[19,54]]
    const targets = {
      wardrobe:[...left,[9,53]], mirror:left, dining:[[46,77]],
      fridge:[[62,68],[76,66],[86,64],[92,62]],
      desk:[[40,69]], shelf:left, lamp:[[38,69]], light:[...left,[6,54]],
    }
    const points = fromHere(job,[stands.room,...targets[item.id]])
    job.visit = ()=>{
      if (!job.reduced) stroll.stopAt(targets[item.id])
      onArrival()
    }
    await animate(job,place,points,points.length>4?1550:860)
    if (active.current !== job) return
    await animate(job,place,[points.at(-1)],300,'idle')
    if (active.current !== job) return
    end(job)
    job.visit()
  }

  function commit(job) {
    if (job.committed || active.current !== job) return
    job.committed = true
    const before = state()
    if (before.run.seq !== job.seq || before.home.equipped.bed !== job.bed) {
      end(job,{ text:'Điều kiện đã thay đổi. Hãy chọn lại.' })
      return
    }
    const result = perform(before,job.id)
    if (!result || result.error) {
      end(job,{ text:result?.error || 'Chưa thể thực hiện.' })
      return
    }
    // The on-map receipt replaces the separate popup used in full-screen menus.
    if (state().stressNotice) state().clearStressNotice()
    const delta = changes(before,state())
    job.result = { text:[result.text, delta].filter(Boolean).join(' · '), dialogue:result.dialogue }
    if (busy(state())) end(job)
  }

  async function act(id, label) {
    if (active.current) return
    const s = state()
    const error = checkActivity(s,id)
    if (error) return setMessage({ error:true, text:error })
    const job = begin(label)
    if (!job) return
    job.id = id
    job.bed = s.home.equipped.bed
    const path = activityPath(id,s.home)
    // Park admission is the explicit choice to spend a turn. Travel there is free.
    if (id === 'walk') commit(job)
    const approach = fromHere(job,path.points || [stands[place]])
    if (approach.length>1) await animate(job,place,approach,path.duration || 700)
    if (path.pose==='sleep') await animate(job,place,[path.points.at(-1),path.at],350)
    if (active.current !== job) return
    commit(job)
    if (active.current !== job) return
    await animate(job,place,path.finish,1350)
    const at = path.at || path.finish?.at(-1) || path.points?.at(-1) || stands[place]
    await animate(job,place,[at],path.hold,path.pose)
    if (path.pose==='sleep') await animate(job,place,[path.at,path.points.at(-1)],350)
    if (id === 'cook') {
      await animate(job,place,path.points.toReversed(),880)
      await animate(job,place,[[46,79]],950,'eat')
    } else if (path.points && !path.finish) {
      await animate(job,place,path.points.toReversed(),path.duration)
    } else if (path.finish) {
      await animate(job,place,path.finish.toReversed(),1250)
    }
    end(job,job.result)
  }

  function skip() {
    const job = active.current
    if (!job) return
    if (job.visit) {
      end(job)
      job.visit()
    } else if (job.destination) {
      job.skip = true
      if (job.ready) job.stop()
    } else {
      commit(job)
      end(job,job.result)
    }
  }
  function cancel() {
    const job = active.current
    if (job) end(job,job.result)
  }
  return { place, frame, stroll:stroll.sprite, visit, go, act, skip, cancel, message, setMessage }
}
