import { useEffect, useRef, useState } from 'react'

// A local opt-in. The audio device is created only from the checkbox gesture.
function tone(ctx,frequency,level,duration) {
  if (!ctx || ctx.state!=='running' || document.hidden) return
  const osc=ctx.createOscillator(), volume=ctx.createGain(), t=ctx.currentTime
  osc.type='triangle'
  osc.frequency.setValueAtTime(frequency,t)
  osc.frequency.exponentialRampToValueAtTime(frequency*.67,t+duration)
  volume.gain.setValueAtTime(0,t)
  volume.gain.linearRampToValueAtTime(level,t+.006)
  volume.gain.exponentialRampToValueAtTime(.0001,t+duration)
  osc.connect(volume).connect(ctx.destination)
  osc.start(t)
  osc.stop(t+duration)
}

export function useWorldSound(sprite,scene,message) {
  const audio=useRef(null)
  const lastStep=useRef(0)
  const [sound,setSound]=useState(false)
  const walking=['walk','run'].includes(sprite?.pose)
  const step=walking ? Math.floor(sprite.stride/(scene==='room'?7:5.7)) : -1
  useEffect(()=>()=>{ audio.current?.close() },[])
  useEffect(()=>{
    if (!sound || step<0 || performance.now()-lastStep.current<130) return
    lastStep.current=performance.now()
    tone(audio.current,(scene==='room'?126:91)+(step%2)*14,.07,.105)
  },[sound,step,scene])
  useEffect(()=>{
    if (sound && message && !message.error) tone(audio.current,630,.045,.19)
  },[sound,message])
  function toggleSound() {
    if (!window.AudioContext) return
    if (sound) {
      audio.current?.suspend()
    } else {
      audio.current ??= new AudioContext()
      const ctx=audio.current
      ctx.resume().then(()=>tone(ctx,490,.05,.2))
    }
    setSound(!sound)
  }
  return {sound,toggleSound}
}
