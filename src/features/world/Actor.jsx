import { useLayoutEffect, useRef } from 'react'
import { paint } from './sprite.js'

const icons = {study:'あ',lift:'↑',sing:'♪',wash:'≈',pray:'☆',relax:'♨',sleep:'Zz',wake:'☀',phone:'♪',check:'♫',yawn:'Zz',tired:'…',worry:'!',wave:'♪',look:'✦',cook:'♨',eat:'♡',play:'♪',sit:'…'}

export default function Actor({ avatar, frame, place, stand, message, npc=false, reduced=false }) {
  const ref = useRef(null)
  const { pose='idle', facing='front', at=stand, stride=0 } = frame || {}
  const walking = pose==='walk' || pose==='run'
  const step = Math.floor(stride / (place==='room'?2.35:1.9))%6
  useLayoutEffect(()=>{
    const ctx = ref.current.getContext('2d')
    if (walking || reduced) {
      paint(ctx,avatar,pose,facing,reduced?0:step)
      return
    }
    let beat=0
    function draw() { paint(ctx,avatar,pose,facing,beat++%24) }
    draw()
    if (pose==='sleep') return
    const interval=setInterval(draw,pose==='idle'?145:130)
    return ()=>clearInterval(interval)
  },[avatar,pose,facing,walking,step,reduced])
  const icon = message?.error?'!':message?'✓':icons[pose] || '•••'
  return <div className={'pixel-actor actor-'+place+' pose-'+pose+(npc?' passerby':'')} aria-hidden="true"
    data-facing={facing} style={{left:at[0]+'%',top:at[1]+'%',zIndex:Math.round(at[1]*2)+1}}>
    <canvas width="24" height="40" ref={ref}/>
    {!walking && (!npc || pose==='wave') && <i>{icon}</i>}
  </div>
}
