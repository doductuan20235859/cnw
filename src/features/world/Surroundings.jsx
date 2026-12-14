import { useEffect, useRef, useState } from 'react'
import Actor from './Actor.jsx'
import { interpolate } from './paths.js'
import { lengthOf } from './navigation.js'
import './surroundings.css'

// Keep passers-by on side paths. Their clock is independent of gameplay.
const paths = {
  park:[[69,29],[71,27],[74,25],[76,25]],
  alley:[[52,37],[69,37],[75,34],[80,21],[88,17],[96,17],[97,2]],
}
function Passerby({ place, paused, reduced }) {
  const [frame,setFrame] = useState(null)
  const elapsed = useRef(0)
  useEffect(()=>{
    if (reduced || paused) return
    const path=paths[place]
    const distance=lengthOf(path)
    const period=1000*distance/12
    let last=performance.now()
    const reversePath=path.toReversed()
    function update() {
      const now=performance.now()
      const dt=Math.min(120,now-last)
      last=now
      if (document.hidden) return
      elapsed.current=(elapsed.current+dt)%(period*2+4000)
      const reverse=elapsed.current>=period+2000
      const progress=Math.min(1,(reverse?elapsed.current-period-2000:elapsed.current)/period)
      const next=interpolate(reverse?reversePath:path,progress)
      setFrame({...next,pose:progress===1?'idle':'walk',stride:progress*distance})
    }
    const timer=setInterval(update,60)
    return ()=>clearInterval(timer)
  },[place,reduced,paused])
  return <Actor avatar="visitor" frame={paused && frame ? {...frame,pose:'idle'} : frame} place={place}
    stand={paths[place][0]} npc reduced={reduced}/>
}

export function Outside({ place, greeting, paused, reduced }) {
  return <>
    <Passerby key={place} place={place} paused={paused} reduced={reduced}/>
    {place==='alley' && <Actor avatar="neighbor" place="alley" npc reduced={reduced}
      frame={{pose:greeting?'wave':'idle',facing:greeting?'front':'right',at:[39,76]}}/>}
    {place==='park' && <div className="park-pond" aria-hidden="true"><i/><i/><i/></div>}
  </>
}

export function Preferences({ reduced, setReduced, sound, toggleSound }) {
  return <section className="world-options" aria-label="Tùy chỉnh bản đồ">
    <label><input type="checkbox" checked={!reduced} onChange={e=>setReduced(!e.target.checked)}/> Chuyển động nhân vật và cảnh</label>
    <label><input type="checkbox" checked={sound} onChange={toggleSound}/> Âm bước chân và tương tác</label>
  </section>
}
