import { useEffect, useRef } from 'react'

// Each character is drawn on a 24 × 40 pixel grid. The bottom centre is the
// foot anchor, including on stairs and bends. Limb offsets follow a four-beat gait.
const front = [
  '       ######',
  '    ###HHHHHH###',
  '   #HHHHHHHHHHHH#',
  '  #HHHBBBBBHHBBHH#',
  ' #HHBBBLBBHHBBBBBH#',
  ' #HBBLLBBHHHBLBBBH#',
  '#HHBBBBHHHHHHHHBBHH#',
  '#HHHHHHHSHHSHHHHHHH#',
  ' #HHHHHSHHSSFHHSHH#',
  ' #HH#SSHHFFFFFSFHH#',
  ' #HHFFFF#FFFFFF#FH#',
  ' #SHFFFF#FFFFFF#FS#',
  ' #SSFFFF#FFFFFS#FS#',
  '  ##FPPFFFFFFFFPP#',
  '    #FFFFFF#FFFF#',
  '     #SSFFFFFFS#',
  '      ##SSSSS##',
  '        #####',
]
const side = [
  '       ######',
  '    ###HHHHHH###',
  '   #HHHHHHHHHHHH#',
  '  #HHHBBBBBBBHHHH#',
  ' #HHHBBLLBBBHHHBBH#',
  ' #HHBBBBBBHHHBBLLBH#',
  '#HHHHHHHHHHHBBBBHHH#',
  '#HHHHHHHHHHHHHHHSH#',
  '#HHHHHHHHHHHHSSSFH#',
  ' #HHHHHHHHHHFFFFFS#',
  ' #HHHHHHSSHHFFFF#F#',
  ' #HHHHHSSFHHFFFF#F#',
  '  #HHHHHSSHFFFFF#FF#',
  '  #HHHHHH#FFFFPPFF#',
  '   #HHHH#FFFFFFF##',
  '    ###SSFFFFFFF#',
  '       #SSSSSSS#',
  '        #######',
]
const back = front.map((line,y)=>y<7 ? line : line.replace(/[^ #]/g,'H'))
const shirt = [
  '   ##SSSS##',
  ' ##CT####TC##',
  '#CCWTCCCCTWCC#',
  '#CCWWTTCCTWWC#',
  ' #CWWWWWWWWC#',
  ' #CWWWWWWWWC#',
  ' #CWWWWWWWTC#',
  ' #CWWWWWTTTC#',
  ' #CTTTTTTTTC#',
  '  #CCCCCCCC#',
  '  ##########',
]
function paint(ctx, girl, pose, facing, beat) {
  const palette = { '#':'#251923',H:girl?'#422337':'#162040',B:girl?'#733849':'#244680',
    L:girl?'#b35d4b':'#4274bf', F:'#ffda9e', S:'#d68b61', P:'#f49472',
    C:girl?'#9d4145':'#aa7c63', T:girl?'#e2785f':'#dabe94', W:girl?'#ffb16b':'#fff0c0',
    D:'#3b384a', N:'#59566c', A:'#fff9e7', G:'#72b3a0' }
  ctx.clearRect(0,0,24,40)
  ctx.save()
  if (facing === 'left') { ctx.translate(24,0); ctx.scale(-1,1) }
  function rect(x,y,w,h,color) {
    ctx.fillStyle = palette[color]
    ctx.fillRect(x,y,w,h)
  }
  function block(x,y,w,h,color) {
    rect(x,y,w,h,'#')
    rect(x+1,y+1,w-2,h-2,color)
  }
  function stamp(rows,x,y) {
    rows.forEach((line,j)=>[...line].forEach((c,i)=>{ if(c!==' ') rect(x+i,y+j,1,1,c) }))
  }
  const walking = pose === 'walk'
  const stride = walking ? [0,1,0,-1][beat] : 0
  const profile = facing === 'left' || facing === 'right'
  const sitting = pose === 'sit' || pose === 'eat'
  const lying = pose === 'sleep'
  const top = sitting ? 6 : stride ? 0 : 1
  const wave = pose === 'wave'
  const phone = pose === 'phone'
  const using = ['play','cook','eat'].includes(pose)
  for (const sign of [-1,1]) {
    const x = profile ? 9+stride*sign*4 : 9+sign*3
    const y = sitting ? 32 : 26
    const lift = stride*sign === -1 ? 3 : 0
    block(x,y,6,39-y-lift,'D')
    rect(x+1,y+1,2,sitting ? 2 : 5,'N')
    block(x+(profile?0:sign),36-lift,7,4,'C')
    rect(x+(profile?1:sign+1),38-lift,5,1,'A')
  }
  if (girl) {
    block(3,10,17,14,'H')
    rect(4,19,2,4,'B')
    rect(17,19,2,4,'B')
  }
  stamp(shirt,5,top+16)
  if (girl) block(5,top+24,14,5,'D')
  function arm(x,y) {
    block(x,y+6,4,5,'F')
    block(x,y,4,8,'W')
    rect(x+1,y+5,2,2,'T')
  }
  if (profile) arm(10-stride*3,top+18)
  else {
    arm(4,top+18-stride)
    if (!phone && !wave) arm(16,top+18+stride)
  }
  const head = facing === 'back' ? back : profile ? side : front
  stamp(head,2,top)
  if (girl && !profile) {
    rect(3,top+9,2,11,'H')
    rect(19,top+9,2,11,'H')
    rect(4,top+6,3,1,'T')
  }
  if (lying) {
    for (const x of [10,17]) {
      rect(x,top+10,1,3,'F')
      rect(x-1,top+12,3,1,'#')
    }
    block(3,21,18,18,'G')
    rect(4,22,16,3,'A')
    rect(4,28,16,1,'A')
  }
  if (phone || wave) {
    block(17,top+16,5,7,'W')
    block(19,top+12,4,7,'F')
    if (phone) block(17,top+10,4,8,'G')
    else block(18+(beat%2),top+9,5,6,'F')
  }
  if (using) {
    const y = top+21+(beat%2)
    block(5,y,5,4,'F')
    block(15,y,5,4,'F')
    block(8,y-1,9,5,pose==='play'?'D':'A')
    if (pose==='play') rect(10,y+1,2,1,'G')
    else rect(9,y-1,7,1,'T')
  }
  ctx.restore()
}

export default function Actor({ avatar, frame, place, stand, message }) {
  const ref = useRef(null)
  const { pose='idle', facing='front', at=stand } = frame || {}
  useEffect(()=>{
    const ctx = ref.current.getContext('2d')
    let beat = 0
    function draw() { paint(ctx, avatar==='linh',pose,facing,beat++%4) }
    draw()
    if (!['walk','wave','cook','eat','play'].includes(pose)) return
    const interval = setInterval(draw,120)
    return ()=>clearInterval(interval)
  },[avatar,pose,facing])
  return <div className={'pixel-actor actor-'+place+' pose-'+pose} aria-hidden="true"
    style={{left:at[0]+'%',top:at[1]+'%'}}>
    <canvas width="24" height="40" ref={ref}/>
    {pose!=='walk' && <i>{pose==='sleep'?'Zz':pose==='phone'?'♪':message?.error?'!':message?'✓':pose==='idle'?'•••':'!'}</i>}
  </div>
}
