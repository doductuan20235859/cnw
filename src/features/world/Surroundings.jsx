import { useEffect, useRef, useState } from 'react'
import Actor from './Actor.jsx'
import { walkTrack } from './walkTrack.js'
import { visibleDelay } from './motionClock.js'
import { lengthOf } from './navigation.js'
import './surroundings.css'

// Keep passers-by on side paths. Their clock is independent of gameplay.
const paths = {
  park:[[69,29],[71,27],[74,25],[76,25]],
  alley:[[52,37],[69,37],[75,34],[80,21],[88,17],[96,17],[97,2]],
}
function Passerby({ place, paused, reduced, fps }) {
  const [frame,setFrame] = useState(null)
  const route = useRef({points:paths[place],reverse:false})
  useEffect(()=>{
    if (reduced || paused) return
    let stop
    const cursor=route.current
    let currentTrack
    function start() {
      const points=cursor.points
      const track=walkTrack(points,{place,duration:1000*lengthOf(points)/12})
      currentTrack=track
      setFrame({at:points[0],pose:'walk',track})
      stop=track.play(fps,()=>{
        const {at,facing}=track.snapshot()
        setFrame({at,pose:'idle',facing})
        currentTrack=null
        cursor.reverse=!cursor.reverse
        cursor.points=cursor.reverse ? paths[place].toReversed() : paths[place]
        stop=visibleDelay(2000,start)
      })
    }
    stop=visibleDelay(0,start)
    return ()=>{
      stop()
      if (currentTrack) {
        const {at,segment}=currentTrack.snapshot()
        cursor.points=[at,...cursor.points.slice(segment+1)]
      }
    }
  },[place,reduced,paused,fps])
  return <Actor avatar="visitor" frame={(paused || reduced) && frame ? {...frame,pose:'idle'} : frame} place={place}
    stand={paths[place][0]} npc reduced={reduced}/>
}

export function Outside({ place, greeting, paused, reduced, fps }) {
  return <>
    <Passerby fps={fps} key={place} place={place} paused={paused} reduced={reduced}/>
    {place==='alley' && <Actor avatar="neighbor" place="alley" npc reduced={reduced}
      frame={{pose:greeting?'wave':'idle',facing:greeting?'front':'right',at:[39,76]}}/>}
    {place==='park' && <div className="park-pond" aria-hidden="true"><i/><i/><i/></div>}
  </>
}

export function Preferences({ reduced, setReduced, sound, toggleSound, fps, setFps }) {
  return <section className="world-options" aria-label="Tùy chỉnh bản đồ">
    <label><input type="checkbox" checked={!reduced} onChange={e=>setReduced(!e.target.checked)}/> Chuyển động nhân vật và cảnh</label>
    <fieldset className="world-fps">
      <legend>Tốc độ khung hình nhân vật</legend>
      {[30,60].map(rate=><label key={rate}>
        <input type="radio" name="world-fps" value={rate} checked={rate===fps}
          onChange={()=>setFps(rate)}/>{rate} FPS
      </label>)}
      <small>{reduced?'Bật chuyển động để áp dụng.':fps===30?'Giảm tải khi di chuyển.':'Chuyển động mượt hơn.'}</small>
    </fieldset>
    <label><input type="checkbox" checked={sound} onChange={toggleSound}/> Âm bước chân và tương tác</label>
  </section>
}
