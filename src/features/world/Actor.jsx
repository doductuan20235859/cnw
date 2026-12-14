import { useLayoutEffect, useRef } from 'react'
import { visibleDelay } from './motionClock.js'
import { paint } from './sprite.js'

const icons = {study:'あ',lift:'↑',sing:'♪',wash:'≈',pray:'☆',relax:'♨',sleep:'Zz',wake:'☀',phone:'♪',check:'✓',yawn:'Zz',tired:'…',worry:'!',wave:'♪',look:'✦',cook:'♨',eat:'♡',snack:'♡',play:'♪',sit:'…'}

export default function Actor({ avatar, outfit, frame, place, stand, message, npc=false, reduced=false, onStep }) {
  const ref = useRef(null)
  const { pose='idle', facing='front', at=stand, track } = frame || {}
  const walking = pose==='walk' || pose==='run'
  const [x,y]=at
  useLayoutEffect(()=>{
    const canvas=ref.current, actor=canvas.parentElement, map=actor.offsetParent
    const ctx=canvas.getContext('2d')
    const viewport=npc ? null : actor.closest('.map-camera')
    let width, height, viewWidth, viewHeight, lastBeat, direction
    let position=track?.snapshot().at || [x,y]
    function move([u,v]) {
      const px=width*u/100, py=height*v/100
      actor.style.transform='translate3d('+px+'px,'+py+'px,0) translate(-50%,-100%)'
      const depth=String(Math.round(v*2)+1)
      if (actor.style.zIndex!==depth) actor.style.zIndex=depth
      if (viewport && width>viewWidth) viewport.scrollLeft=px-viewWidth*.5
      if (viewport && height>viewHeight) viewport.scrollTop=py-viewHeight*.64
    }
    function resize() {
      width=map.clientWidth
      height=map.clientHeight
      viewWidth=viewport?.clientWidth
      viewHeight=viewport?.clientHeight
      move(position)
    }
    const observer=new ResizeObserver(resize)
    observer.observe(map)
    if (viewport) observer.observe(viewport)
    resize()
    function draw({at,facing,beat}) {
      position=at
      move(at)
      if (lastBeat===beat && direction===facing) return
      if (direction!==facing) actor.dataset.facing=facing
      if (lastBeat!=null && Math.floor(lastBeat/6)!==Math.floor(beat/6)) onStep?.(place,Math.floor(beat/6))
      paint(ctx,avatar,pose,facing,beat%12,outfit)
      direction=facing
      lastBeat=beat
    }
    let stop
    if (track && walking && !reduced) {
      stop=track.subscribe(draw)
    } else {
      actor.dataset.facing=facing
      let beat=0
      function still() {
        paint(ctx,avatar,pose,facing,beat++%24,outfit)
        if (!reduced && pose!=='sleep') stop=visibleDelay(pose==='idle'?145:130,still)
      }
      still()
    }
    return ()=>{ observer.disconnect(); stop?.() }
  },[avatar,outfit,pose,facing,walking,track,reduced,npc,onStep,place,x,y])
  const icon = message?.error?'!':message?'✓':icons[pose] || '•••'
  return <div className={'pixel-actor actor-'+place+' pose-'+pose+(npc?' passerby':'')} aria-hidden="true">
    <canvas width="24" height="40" ref={ref}/>
    {!walking && (!npc || pose==='wave') && <i>{icon}</i>}
  </div>
}
