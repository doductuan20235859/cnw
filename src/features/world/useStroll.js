import { district } from '../../../shared/features/journey/district.js'
import { useEffect, useRef, useState } from 'react'
import { interpolate, stands } from './paths.js'
import { lengthOf, navigation } from './navigation.js'

// Idle behaviour never dispatches gameplay actions or writes to the save.
const routines = {
  room: [
    [[59,68],'look','back'], [[70,67],'check','front'],
    [[43,71],'idle','front'], [[35,69],'yawn','front'],
  ],
  park: [
    [[37,70],'look','back'], [[50,79],'check','front'],
    [[62,68],'look','back'], [[50,79],'idle','front'],
  ],
  alley: [[[48,44],'look','right'], [[48,62],'check','front'], [[47,69],'wave','front']],
}

export function useStroll(place, paused, {home,health,stress,reduced,overview}) {
  const [sprite,setSprite] = useState(null)
  const [pick,setPick] = useState(null)
  const last = useRef(null)
  const index = useRef(0)
  const equipment = home.equipped
  const target = pick?.place===place && pick.equipment===equipment ? pick.at : null
  function walkTo(point) {
    const grid=navigation(place,home)
    const at=grid.walkTarget(point)
    const start=last.current?.place===place ? last.current.at : stands[place]
    if (!at || !grid.route(start,at)) return false
    setPick({place,at,equipment})
    return true
  }
  useEffect(()=>{
    if (paused || (!target && (reduced || overview))) return
    let raf,timer
    const grid = navigation(place,{equipped:equipment})
    const arriving = !target && !last.current && place==='room'
    const routine = routines[place] || [
      [district[place].trail.at(-2),'look','back'],
      [stands[place],'check','front'],
    ]
    let from = arriving ? [42,97] : last.current?.place===place ? last.current.at : stands[place]
    let returning = !target && (arriving || last.current?.visiting)
    function show(next) {
      last.current = next
      setSprite(next)
    }
    function step() {
      const [to,pose,facing] = target ? [target,'idle','front'] : returning ? [stands[place],'idle','front'] : routine[index.current++%routine.length]
      const path = grid.route(from,to)
      if (!path) {
        timer = setTimeout(step,3000)
        return
      }
      const distance=lengthOf(path)
      const duration=Math.max(250,distance*(target ? 30 : returning && !arriving ? 26 : 50)*(health<20?1.55:1))
      const start=performance.now()
      function draw(now) {
        const t = reduced ? 1 : Math.min(1,Math.max(0,now-start)/duration)
        if (t<1) {
          show({place,...interpolate(path,t),pose:'walk',stride:distance*t,visiting:returning})
          raf=requestAnimationFrame(draw)
          return
        }
        from=path.at(-1)
        returning=false
        if (target) {
          show({place,at:from,pose:'idle',facing:'front',picked:true})
          // Give the player time to inspect the spot before idle roaming resumes.
          timer=setTimeout(()=>setPick(null),5500)
          return
        }
        const mood=health<20?'tired':stress>=70?'worry':pose
        show({place,at:from,pose:mood,facing:mood===pose?facing:'front'})
        timer=setTimeout(()=>{
          show({place,at:from,pose:'idle',facing:'front'})
          timer=setTimeout(step,health<20?4300:1500)
        },1700)
      }
      raf=requestAnimationFrame(draw)
    }
    timer=setTimeout(step,target || arriving?0:returning?350:2100)
    return ()=>{ clearTimeout(timer); cancelAnimationFrame(raf) }
  },[place,paused,equipment,health,stress,reduced,overview,target])
  function reset() {
    setPick(null)
    setSprite(null)
    last.current = {place,at:stands[place]}
  }
  function stopAt(at,facing,location=place) {
    last.current = {place:location,at,pose:'idle',facing,visiting:true}
    setSprite(last.current)
  }
  const current = sprite?.place===place && (!reduced || sprite.picked) ? sprite : null
  return { sprite:paused && current ? {...current,pose:'idle'} : current,reset,stopAt,walkTo,target }
}
