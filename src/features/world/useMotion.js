import { gameTime } from '../../../shared/features/journey/calendar.js'
import pharmacy from '../../../map/25-pharmacy.svg?url'
import { visibleDelay } from './motionClock.js'
import { walkTrack } from './walkTrack.js'
import { district } from '../../../shared/features/journey/district.js'
import { navigation, lengthOf, interactionPoint, facingFor } from './navigation.js'
import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../stores/gameStore.js'
import { useStroll } from './useStroll.js'
import { busy } from '../../../shared/features/journey/rules.js'
import { activityPath, planActivity, changes, checkActivity, currentPlace, perform, places, stands, travelPath } from './paths.js'
// Vite emits URLs at build time. The browser fetches only the selected route.
const files=import.meta.glob(['../../../map/*.png','!../../../map/01-*.png'],{eager:true,query:'?url',import:'default'})
const urls=Object.fromEntries(Object.entries(files).map(([name,url])=>[Number(name.split('/').at(-1).slice(0,2)),url]))
export const art=Object.fromEntries(Object.entries(district).map(([key,scene])=>[key,urls[scene.number]]))
art.room='/assets/home/room.png'
art.pharmacy=pharmacy
art.field='/assets/lotus-field.png'
const state = useGameStore.getState

// A guided visit to the alley uses the same meeting point as the free greeting.
function entryFor(place) {
  if (place !== 'alley') return district[place]
  const { points, pose, hold } = activityPath('greet')
  return { ...district.alley, approach:points.slice(1), pose, hold, facing:'front' }
}

function preload(place) {
  const image = new Image()
  image.src = art[place]
  return image.decode()
}

export function useMotion(closePanel, paused, reduced, overview, fps) {
  const [frame, setFrame] = useState(null)
  const [message, setMessage] = useState(null)
  const active = useRef(null)
  const place = useGameStore(s => currentPlace(s.run))
  const home = useGameStore(s=>s.home)
  const health = useGameStore(s=>s.farm.health)
  const stress = useGameStore(s=>s.stress)
  const stroll = useStroll(place, !!(paused || frame || message), { home,health,stress,reduced,overview,fps })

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
    if (result && result===job.result && !busy(state())) job.done?.()
  }

  function begin(label, destination) {
    if (active.current || busy(state())) return
    closePanel()
    setMessage(null)
    const job = {
      origin:stroll.position(), equipment:home.equipped,
      label, destination, seq:state().run.seq, stop:()=>{},
      reduced,
    }
    active.current = job
    stroll.reset()
    setFrame({ place, at:job.origin, label })
    return job
  }

  function blocked(job) {
    end(job,{error:true,text:'Lối đi bị chắn. Hãy kiểm tra lại nội thất.'})
  }

  // Only one animation can own the character. Cancelling resolves its pending step.
  function animate(job, scene, points, duration, pose, facing='front') {
    if (active.current !== job || !points) return Promise.resolve()
    const distance = pose ? 0 : lengthOf(points)
    if (!pose && distance<0.01) return Promise.resolve()
    const tired = health<20
    const running = !tired && !!job.destination && distance>35
    if (!pose) duration = Math.max(250,duration ?? distance*(scene==='room'?29:24))*(tired?1.42:1)
    if (job.reduced) return Promise.resolve()
    return new Promise(resolve=>{
      const track=pose ? null : walkTrack(points,{
        place:scene,duration,run:running,clear:navigation(scene,home).clear,
      })
      setFrame({place:scene,at:points[0],facing,track,pose:pose || (running?'run':'walk'),
        label:job.label,committed:job.committed})
      const stop=track ? track.play(fps,resolve) : visibleDelay(duration,resolve)
      job.stop=()=>{ stop(); resolve() }
    })
  }

  function walkTo(point) {
    if (active.current || busy(state())) return
    setMessage(stroll.walkTo(point) ? null : {error:true,text:'Không tìm được lối đi. Hãy chọn chỗ khác.'})
  }

  async function go(destination,onArrival,pose) {
    const path = travelPath(place,destination)
    if (!path.length) return
    const job = begin('Đến ' + places[destination], destination)
    if (!job) return
    async function saveArrival() {
      job.saving=true
      const saved=await state().arrive(destination,job.seq)
      job.saving=false
      if (active.current!==job) return false
      if (!saved || currentPlace(state().run)!==destination) {
        end(job,{error:true,text:state().syncError || 'Không lưu được vị trí. Hãy thử lại.'})
        return false
      }
      return true
    }
    async function unavailable() {
      if (active.current !== job || job.saving) return
      // Always allow the return journey, even if an outdoor image is offline.
      if (destination==='room') {
        if (!await saveArrival()) return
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
    if (active.current !== job || job.saving) return
    job.ready = true
    for (const step of path) {
      if (job.skip || active.current!==job) break
      const start = step===path[0] ? job.origin : step.points[0]
      const route = navigation(step.place,home).through(start,step.points.slice(1))
      if (!route) return blocked(job)
      await animate(job,step.place,route,step.duration)
    }
    if (active.current !== job) return
    // A null pose stops at the entrance until the service is confirmed.
    // Food orders also wait here, except for a guided shop conversation.
    const site=entryFor(destination)
    const inside=pose!==null && onArrival && site.approach && (site.action!=='shop' || pose)
    if (inside && !job.skip) {
      const route=navigation(destination,home).through(stands[destination],site.approach)
      if (!route) return blocked(job)
      await animate(job,destination,route)
      if (!job.skip) await animate(job,destination,[route.at(-1)],site.hold ?? 900,pose ?? site.pose,site.facing)
    }
    if (active.current!==job) return
    if (!await saveArrival()) return
    end(job)
    if (currentPlace(state().run)!==destination || busy(state())) return
    if (inside && !reduced) stroll.stopAt(site.approach.at(-1),site.facing ?? 'back',destination)
    onArrival?.()
  }

  async function enter(onArrival,pose) {
    const site=entryFor(place)
    if (!site.approach) return onArrival()
    const job=begin(site.button)
    if (!job) return
    const points=navigation(place,home).through(job.origin,[stands[place],...site.approach])
    if (!points) return blocked(job)
    job.visit=()=>{
      if (!reduced) stroll.stopAt(points.at(-1),site.facing ?? 'back')
      onArrival()
    }
    await animate(job,place,points)
    await animate(job,place,[points.at(-1)],site.hold ?? 900,pose ?? site.pose,site.facing)
    if (active.current!==job) return
    end(job)
    job.visit()
  }

  async function visit(item, onArrival) {
    const job = begin('Đến ' + item.name.toLowerCase())
    if (!job) return
    const route = navigation(place,home).route(job.origin,interactionPoint(item))
    if (!route) return blocked(job)
    const at=route.at(-1), facing=facingFor(item)
    job.visit = ()=>{
      if (!reduced) stroll.stopAt(at,facing)
      onArrival()
    }
    await animate(job,place,route)
    if (active.current !== job) return
    await animate(job,place,[at],350,'reach',facing)
    if (active.current !== job) return
    end(job)
    job.visit()
  }

  async function commit(job) {
    if (job.committed || active.current !== job) return
    job.committed = true
    const before = state()
    if (before.run.seq !== job.seq || before.home.equipped !== job.equipment) {
      end(job,{ text:'Điều kiện đã thay đổi. Hãy chọn lại.' })
      return
    }
    job.saving=true
    const result = await perform(before,job.id)
    job.saving=false
    if (active.current!==job) return
    if (!result || result.error) {
      end(job,{ error:true, text:result?.error || state().syncError || 'Chưa thể thực hiện.' })
      return
    }
    // The on-map receipt replaces the separate popup used in full-screen menus.
    if (state().stressNotice) state().clearStressNotice()
    const next=state()
    const clock=gameTime(next.run)
    const passed=before.run.left!==next.run.left || before.run.minutes!==next.run.minutes
    const night=(next.run.sleep?.late??0)>(before.run.sleep?.late??0)
      ? (next.run.sleep.ill?'Thức khuya · Đang ốm':'Thức khuya') : ''
    const delta = [changes(before,next),night,passed && clock.time].filter(Boolean).join(' · ')
    job.result = { text:[result.text, delta].filter(Boolean).join(' · '), dialogue:result.dialogue }
    if (busy(state())) end(job)
  }

  async function act(id, label, done) {
    if (active.current) return
    const s = state()
    const error = checkActivity(s,id)
    if (error) return setMessage({ error:true, text:error })
    const job = begin(label)
    if (!job) return
    job.id = id
    job.done = done
    const plan = planActivity(id,place,s.home,job.origin)
    if (!plan) return blocked(job)
    const { path, approach, finish, at, eat, after, back } = plan
    // Only scripted poses can enter furniture after reaching its edge.
    if (id==='walk') await commit(job)
    await animate(job,place,approach,path.duration)
    if (active.current !== job) return
    if (path.pose==='sleep') {
      await animate(job,place,[at],220,'sit')
      await animate(job,place,[at,path.at],380)
    }
    if (active.current !== job) return
    const deferred=after || path.seat || ['cook','night','clinic','pharmacy'].includes(id)
    if (!deferred) await commit(job)
    if (active.current !== job) return
    if (finish) await animate(job,place,finish,1600)
    if (path.seat) await animate(job,place,[at],300,'sit',path.facing)
    await animate(job,place,[path.seat || path.at || at],path.hold,path.pose,path.facing)
    if (path.seat) await animate(job,place,[at],250,'wake',path.facing)
    if (path.pose==='sleep') {
      await animate(job,place,[path.at],350,'wake')
      await animate(job,place,[path.at,at],380)
    }
    if (eat) {
      await animate(job,place,eat)
      await animate(job,place,[eat.at(-1)],300,'sit')
      await animate(job,place,[[56,76]],2400,'eat')
      await animate(job,place,[eat.at(-1)],250,'wake')
    }
    if (deferred) await commit(job)
    if (active.current !== job) return
    if (after) {
      const {pose,facing}=path.after
      job.label=pose==='look'?'Soi gương':'Dùng bữa'
      await animate(job,place,after)
      await animate(job,place,[after.at(-1)],1600,pose,facing)
    }
    await animate(job,place,back)
    end(job,job.result)
  }

  async function skip() {
    const job = active.current
    if (!job || job.saving) return
    if (job.visit) {
      end(job)
      job.visit()
    } else if (job.destination) {
      job.skip = true
      if (job.ready) job.stop()
    } else {
      await commit(job)
      end(job,job.result)
    }
  }
  function cancel() {
    const job = active.current
    if (job && !job.saving) end(job,job.result)
  }
  return { place, frame, stroll:stroll.sprite, walkTo, target:stroll.target, visit, enter, go, act, skip, cancel, message, setMessage }
}
