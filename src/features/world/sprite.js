import { clothes } from '../../../shared/features/journey/fashion.js'

// Each character is drawn on a 24 × 40 pixel grid. The bottom centre is the
// foot anchor, including on stairs and bends. Limb offsets follow the twelve poses of each stride.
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
export function paint(ctx, avatar, pose, facing, beat, outfit) {
  const girl = avatar==='linh' || avatar==='visitor'
  const neighbor = avatar==='neighbor'
  const palette = { '#':'#251923',H:girl?'#422337':'#162040',B:girl?'#733849':'#244680',
    L:girl?'#b35d4b':'#4274bf', F:'#ffda9e', S:'#d68b61', P:'#f49472',
    C:girl?'#9d4145':'#aa7c63', T:girl?'#e2785f':'#dabe94', W:girl?'#ffb16b':'#fff0c0',
    D:'#3b384a', N:'#59566c', A:'#fff9e7', G:'#72b3a0' }
  if (neighbor) Object.assign(palette,{H:'#473832',B:'#866753',L:'#c2936f',C:'#174945',T:'#388278',W:'#7ac0ac'})
  if (avatar==='visitor') Object.assign(palette,{H:'#29202c',B:'#523544',L:'#76444a',C:'#323f70',T:'#6474ae',W:'#abbce5'})
  const jacket=clothes[outfit?.top], pants=clothes[outfit?.bottom]
  const style=jacket?.style
  if (jacket?.colors) [palette.C,palette.T,palette.W]=jacket.colors
  if (pants?.colors) [palette.D,palette.N]=pants.colors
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
  const run = pose==='run'
  const walking = pose==='walk' || run
  const phase=beat%12
  const stride = walking ? [4,3,2,0,-2,-3,-4,-3,-2,0,2,3][phase] : 0
  const swingFoot = walking ? [0,1,3,4,3,1][phase%6] : 0
  const profile = facing==='left' || facing==='right'
  const asleep = pose==='sleep'
  const sitting = ['sit','eat','wake','study','relax'].includes(pose)
  const sleepy = ['yawn','tired'].includes(pose)
  const using = ['cook','play','eat','check'].includes(pose)
  const swing = Math.round(stride*(run?1.1:.8))
  const lift = walking ? [2,1,0,0,0,1][phase%6] : 1
  const top = sitting ? 6 : sleepy ? 3 : lift
  const rightBusy = ['wave','phone','yawn','reach','worry'].includes(pose)
  const blink = asleep || sleepy || (beat===7 && !walking)

  // Feet plant alternately. In profile the far leg is shaded and partially occluded.
  for (const sign of [-1,1]) {
    const step=stride*sign
    const airborne=sign===(phase<6?-1:1)
    const raise=airborne ? Math.round(swingFoot*(run?1.5:1)) : 0
    const x=profile ? 9+step : 9+sign*3
    const y=sitting?32:26
    const shoeX=x+(profile?0:sign)
    block(x,y,6,39-y-raise,'D')
    if (sign>0 || !profile) rect(x+1,y+1,2,sitting?2:5,'N')
    if (pants?.style==='shorts' && !sitting) rect(x+1,31,4,Math.max(0,5-raise),'F')
    if (pants?.style==='stripe' && !sitting) rect(x+(sign<0?1:4),29,1,7-raise,'A')
    block(shoeX,36-raise,7,4,'C')
    rect(shoeX+1,38-raise,5,1,'A')
    rect(shoeX+3,37-raise,2,1,'T')
  }
  if (sitting) {
    block(5,31,7,5,'D')
    block(12,31,7,5,'D')
    rect(6,32,4,1,'N')
    rect(13,32,4,1,'N')
  }
  if (girl) {
    block(3,10+(walking?lift-1:0),17,14,'H')
    rect(4,19,2,4,'B')
    rect(17,19,2,4,'B')
  }
  stamp(shirt,5,top+16)
  if (girl && !pants?.colors) block(5,top+24,14,5,'D')
  if (style==='tee' || style==='knit') {
    rect(8,top+20,8,1,'A')
    rect(8,top+22,8,1,style==='tee'?'T':'A')
  }
  if (style==='coat' || style==='rain' || style==='jacket') {
    block(5,top+18,14,style==='coat'?12:10,'W')
    rect(6,top+25,12,2,'T')
    if (facing!=='back') {
      rect(profile?16:11,top+18,1,9,'C')
      for (const offset of [20,23,26]) rect(profile?15:12,1+top+offset,1,1,'A')
    }
  }
  if (style==='polo' && facing!=='back') {
    rect(9,top+18,6,2,'A')
    rect(11,top+19,2,3,'C')
  }
  function arm(x,y) {
    block(x,y+6,4,5,'F')
    block(x,y,4,8,'W')
    rect(x+1,y+5,2,2,style==='tee' || style==='polo'?'F':'T')
  }
  if (profile) arm(10-swing,top+18-Math.abs(swing))
  else {
    arm(4,top+18-Math.max(0,swing))
    if (!rightBusy) arm(16,top+18+Math.min(0,swing))
  }
  if (using && facing==='back') {
    block(4,top+16+beat%2,4,5,'F')
    block(16,top+17-beat%2,4,5,'F')
  }
  const head = facing==='back' ? back : profile ? side : front
  const headX = profile && run ? 3 : 2
  stamp(head,headX,top)
  if (walking && (phase%6===2 || phase%6===3)) {
    // A loose lock trails the rise of the shoulders by one pixel.
    rect(headX+(profile?3:6),top,3,1,'H')
    rect(headX+(profile?2:5),top+1,3,1,'B')
  }
  if (girl && !profile) {
    rect(3,top+9,2,11,'H')
    rect(19,top+9,2,11,'H')
    rect(4,top+6,3,1,'T')
  }
  if (facing==='back') {
    rect(9,top+16,6,1,'H')
    rect(7,top+14,10,1,'B')
    if (girl) {
      block(8,top+11,8,10,'H')
      rect(9,top+12,6,2,'T')
      rect(10,top+16,2,4,'B')
    }
  } else if (blink) {
    for (const x of profile ? [18] : [10,17]) {
      rect(x,top+10,1,3,'F')
      rect(x-1,top+12,3,1,'#')
    }
  }
  if (!asleep && (style==='coat' || style==='knit')) {
    block(6,top+16,12,4,'A')
    rect(7,top+18,10,1,'T')
    if (facing!=='back') block(8,top+18,4,6,'A')
  }
  if (!asleep && style==='rain') {
    block(3,top+1,18,6,'W')
    rect(6,top,12,2,'C')
    rect(7,top+1,10,2,'W')
    rect(2,top+5,20,2,'T')
    rect(3,top+7,2,9,'W')
    if (!profile) rect(19,top+7,2,9,'W')
    if (facing==='back') block(4,top+5,16,11,'W')
  }
  if (asleep) {
    block(2,21,20,19,'G')
    rect(3,22,18,3,'A')
    rect(3,28,18,1,'A')
    rect(3,36,18,1,'A')
  }
  if (pose==='phone' || pose==='wave') {
    block(17,top+16,5,7,'W')
    block(19,top+12,4,7,'F')
    if (pose==='phone') {
      block(17,top+10,4,8,'G')
      rect(18,top+11,2,1,'A')
      if (beat%2) rect(13,top+14,2,1,'B')
    } else block(18+(beat%3)-1,top+9,5,6,'F')
  }
  if (pose==='yawn' || pose==='worry') {
    block(16,top+15,5,8,'W')
    block(13,top+(pose==='worry'?9:14),6,5,'F')
  }
  if (pose==='study' && facing==='back') {
    // The notebook is on the desk in the room layer, beyond the actor.
    block(16,top+16,5,9,'W')
    block(17,top+13+beat%2,4,6,'F')
    rect(20+beat%2,top+10,1,6,'C')
  } else if (pose==='study' || pose==='lift' || (pose==='wash' && facing!=='back')) {
    const y=top+19+beat%2
    if (pose==='study') {
      block(5,y,14,8,'G')
      rect(7,y+1,4,5,'A')
      rect(12,y+1,5,5,'A')
      rect(13,y+2,3,1,'T')
      rect(14+beat%3,y-1,1,5,'D')
    } else if (pose==='lift') {
      block(5,y-2,14,11,'C')
      rect(6,y-1,12,3,'T')
      rect(11,y-1,2,5,'W')
      rect(14,y+4,3,2,'A')
    } else {
      block(6,y-3,10,6,'P')
      block(8,y,10,5,'A')
      block(5,y+2,14,7,'G')
      for (let x=7;x<=15;x+=2) rect(x,y+4,1,3,'D')
    }
    block(4,y+2,4,5,'F')
    block(16,y+2,4,5,'F')
  }
  if (pose==='wash' && facing==='back') {
    // Face the washer and reach towards its control panel.
    block(17,top+15-beat%2,4,6,'F')
  }
  if (pose==='pray') {
    block(6,top+19,12,5,'W')
    block(9,top+15+beat%2,6,8,'F')
    rect(12,top+16,1,5,'S')
  }
  if (pose==='relax') {
    block(5,top+1,14,4,'A')
    rect(7,top+2,10,1,'G')
  }
  if (pose==='sing') {
    block(14,top+15,4,9,'N')
    block(13,top+13,6,6,'D')
    rect(14,top+14,4,2,'A')
    block(15,top+19,5,4,'F')
    const y=top+7-beat%4
    rect(21,y,1,5,'#')
    rect(19,y+4,3,2,'#')
    rect(22,y,2,2,'#')
  }
  if (pose==='reach') {
    block(16,top+17,6,5,'W')
    block(19,top+14+beat%2,4,5,'F')
  }
  if ((pose==='eat' || pose==='snack') && facing!=='back') {
    const lift=[0,1,3,5,6,6,5,2][beat%8]
    block(5,top+22,14,5,'P')
    rect(7,top+22,10,1,'A')
    rect(8,top+24,8,1,'C')
    rect(10,top+21,4,1,'G')
    block(4,top+22,4,5,'F')
    block(16,top+21-lift,5,5,'F')
    rect(13,top+21-lift,7,1,'#')
    rect(14,top+19-lift,6,1,'#')
    rect(12,top+20-lift,3,2,'A')
  } else if (using && facing!=='back') {
    const y=top+21+(beat%2)
    block(5,y,5,4,'F')
    block(15,y,5,4,'F')
    if (pose==='check') {
      block(10,y-5,5,8,'G')
      rect(11,y-4,3,3,'A')
    } else if (pose==='play') {
      block(8,y-1,9,5,'D')
      rect(10,y+1,2,1,'G')
      rect(14,y+1,1,1,'P')
    } else {
      block(7,y-1,11,5,pose==='cook'?'D':'A')
      rect(8,y-1,9,1,'T')
      rect(10,y-2,3,1,'G')
      const dy = [0,2,4,6,4,2][beat%6]
      rect(15,y-3-dy,1,5,'C')
      rect(13,y-3-dy,1,5,'C')
      rect(12,y-3-dy,4,1,'P')
    }
  }
  ctx.restore()
}
