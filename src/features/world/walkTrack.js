import { lengthOf } from './navigation.js'
import { playFrames } from './motionClock.js'

const mix=([x,y],[u,v],t)=>[x+(u-x)*t,y+(v-y)*t]

// Round only the last few tiles of each corner. Preserve the original bend
// when any chord of the curve would cut across an obstacle.
function roundBends(points,clear) {
  if (!clear || points.length<3) return points
  const result=[points[0]]
  for (let i=1;i<points.length-1;i++) {
    const a=points[i-1], b=points[i], c=points[i+1]
    const ab=lengthOf([a,b]), bc=lengthOf([b,c])
    const radius=Math.min(2.4,ab*.32,bc*.32)
    if (radius<.2) { result.push(b); continue }
    const left=mix(b,a,radius/ab), right=mix(b,c,radius/bc)
    const arc=[0,.25,.5,.75,1].map(t=>mix(mix(left,b,t),mix(b,right,t),t))
    const check=[result.at(-1),...arc,c]
    if (check.every((p,j)=>!j || clear(check[j-1],p))) result.push(...arc)
    else result.push(b)
  }
  result.push(points.at(-1))
  return result
}

// A short linear acceleration and braking ramp, with steady speed in between.
export function easedDistance(t,ramp) {
  if (t<=0 || t>=1) return t
  if (t<ramp) return t*t/(2*ramp*(1-ramp))
  if (t>1-ramp) return 1-(1-t)*(1-t)/(2*ramp*(1-ramp))
  return (t-ramp/2)/(1-ramp)
}

export function compilePath(points,clear) {
  const path=roundBends(points,clear)
  const segments=[]
  let length=0
  for (let i=1;i<path.length;i++) {
    const a=path[i-1], b=path[i], size=lengthOf([a,b])
    if (!size) continue
    const dx=b[0]-a[0], dy=b[1]-a[1]
    const facing=Math.abs(dx)*1.5>Math.abs(dy) ? (dx>0?'right':'left') : (dy>0?'front':'back')
    segments.push({a,b,size,start:length,facing,segment:i-1})
    length+=size
  }
  function sample(progress) {
    if (!segments.length) return {at:path[0],facing:'front'}
    const d=length*progress
    const s=segments.find(v=>d<=v.start+v.size) || segments.at(-1)
    const at=progress>=1 ? path.at(-1) : mix(s.a,s.b,(d-s.start)/s.size)
    return {at,facing:s.facing,segment:s.segment}
  }
  return {length,sample}
}

// The actor subscribes directly. React only receives a new track at the
// start of a path, while taps can read the exact current foot position.
export function walkTrack(points,{place,duration,run=false,clear}) {
  const route=compilePath(points,clear)
  const ramp=Math.min(.2,110/duration)
  // Keep a natural cadence even on a short cutaway across a large map.
  const cycles=Math.min(route.length/(place==='room'?14:11.4),
    duration/1000*(1-ramp)*(run?2.4:1.9))
  function sample(t) {
    const progress=easedDistance(t,ramp)
    const beat=Math.floor(progress*cycles*12)
    return {...route.sample(progress),beat}
  }
  let current=sample(0), listener
  return {
    snapshot() { return current },
    sample,
    subscribe(draw) {
      listener=draw
      draw(current)
      return ()=>{ if (listener===draw) listener=null }
    },
    play(fps,done) {
      return playFrames(duration,fps,t=>{
        current=sample(t)
        listener?.(current)
      },done)
    },
  }
}
