const ink = '#243b46'
const cream = '#fff6d6'
const green = '#177052'
const red = '#b53836'
const gold = '#ffc356'
const round = Math.round
const lerp = (a,b,t)=>a+(b-a)*t
const phase = (t,start,end)=>Math.min(1,Math.max(0,(t-start)/(end-start)))
const smooth = t=>t*t*(3-2*t)

function studio(ctx,sprite) {
  function rect(x,y,w,h,c) {
    ctx.fillStyle=c
    ctx.fillRect(round(x),round(y),round(w),round(h))
  }
  function panel(x,y,w,h,c,edge=ink) {
    rect(x,y,w,h,edge)
    rect(x+1,y+1,w-2,h-2,c)
  }
  function line(x,y,X,Y,width,c) {
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y))))
    for(let i=0;i<=steps;i++) rect(lerp(x,X,i/steps),lerp(y,Y,i/steps),width,width,c)
  }
  function text(str,x,y,c=cream,size=10) {
    ctx.font='bold '+size+'px sans-serif'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.fillStyle=c
    ctx.fillText(str,round(x),round(y))
  }
  function label(str,x,y,w,color=ink) {
    panel(x-w/2,y-8,w,16,color)
    text(str,x,y+1)
  }
  function worker(x,y,walk,bend=0,hand,scale=2) {
    const bob=walk?round(Math.sin(walk*2*Math.PI)):0
    const frame=Math.floor(walk*2)%4
    rect(x-5*scale,y,10*scale,2,'#263b454d')
    if(sprite?.naturalWidth) {
      const w=sprite.naturalWidth/4,h=sprite.naturalHeight,cut=round(h*.64)
      const left=round(x-8*scale),hip=round(y-6*scale+bob)
      ctx.drawImage(sprite,frame*w,cut,w,h-cut,left,hip,16*scale,6*scale)
      ctx.drawImage(sprite,frame*w,0,w,cut,left+round(4*bend),hip-10*scale+round(8*bend),16*scale,10*scale+1-round(5*bend))
    } else {
      rect(x-5,y-23,10,17,'#356979')
      rect(x-4,y-30,9,8,'#edb588')
      rect(x-6,y-33,12,5,ink)
      rect(x-5,y-6,4,6,ink)
      rect(x+2,y-6,4,6,ink)
    }
    if(hand) {
      line(x+1+bend*3,y-15+bend*5,hand[0],hand[1],4,'#37647a')
      rect(hand[0],hand[1],4,4,'#efb47d')
    }
  }
  function crate(x,y,w=20,h=16) {
    panel(x,y,w,h,'#ce8147','#6b4735')
    rect(x+1,y+1,w-2,h-5,'#efb369')
    rect(x+w/2-2,y+1,4,h-2,'#ffda91')
    rect(x+3,y+4,5,4,cream)
    rect(x+3,y+5,4,1,ink)
  }
  function plant(x,y) {
    rect(x-5,y-11,10,11,'#b96345')
    rect(x-7,y-12,14,3,'#e69468')
    for(const d of [-1,0,1]){
      line(x,y-13,x+d*5,y-22,2,green)
      rect(x+d*6-3,y-28+Math.abs(d)*5,7,8,d===1?'#77a767':'#438464')
    }
  }
  function windows(y,sky) {
    rect(0,y,320,44,sky)
    rect(244,y+5,13,13,'#fff1b5')
    for(let i=0;i<24;i++){
      const top=y+11+(i*17)%22
      rect(i*14,top,14,y+45-top,i%2?'#94b3bb':'#82a4b2')
      for(let j=top+4;j<y+40;j+=7) rect(i*14+3,j,6,3,'#ccdbcb')
    }
    for(let x=0;x<320;x+=40) rect(x,y,4,44,'#476675')
    rect(0,y+43,320,4,ink)
    rect(0,y+44,320,1,cream)
  }
  function floor(y,color) {
    rect(0,y,320,140-y,color)
    for(let j=y+4;j<140;j+=16) rect(0,j,320,1,'#29394924')
    for(let i=-60;i<400;i+=32) line(i,y,i+(i-160)*.25,140,1,'#29394924')
  }
  return {rect,panel,line,text,label,worker,crate,plant,windows,floor}
}

function warehouse(a,{task,choice,ok,t}) {
  const {rect,panel,line,label,worker,crate,windows,floor}=a
  rect(0,0,320,140,'#b2c5be')
  windows(0,'#ffd79e')
  for(let i=0;i<320;i+=64){
    line(i,0,i+22,19,3,'#455d65')
    line(i+42,19,i+64,0,3,'#455d65')
  }
  rect(0,0,320,5,ink)
  rect(0,20,320,3,ink)
  floor(90,'#b7bab0')
  for(let x=0;x<320;x+=25) rect(x,129,16,3,'#ffe3a0')
  for(let i=0;i<3;i++) crate(3,73-i*17,28)
  // Side view of a delivery truck with three numbered cargo bays.
  panel(89,28,181,69,'#47616a')
  rect(91,30,177,5,'#efaa51')
  panel(270,46,34,51,'#c3583b')
  panel(273,50,28,19,'#77adb5')
  line(280,51,274,61,3,'#c8e5d8')
  rect(304,69,10,28,'#ad4434')
  rect(308,77,6,6,gold)
  rect(87,96,230,6,ink)
  for(const x of [108,131,286]) {
    rect(x-10,99,20,10,ink)
    rect(x-7,95,14,18,ink)
    panel(x-5,99,10,10,'#9fb0ac')
  }
  const shelves = task.slots ?? task.options.map(name=>({top:name.includes('Trên'),fragile:name.includes('dễ vỡ')}))
  shelves.forEach(({top,fragile,size},i)=>{
    const x=120+i*59,y=top?65:92
    const color=choice===i?(ok?green:red):ink
    panel(x-27,37,54,58,'#334954')
    rect(x-25,65,50,3,'#899899')
    rect(x-25,92,50,2,'#899899')
    rect(x-22,y-2,(size??4)*7,2,choice===i?gold:'#9acdc6')
    if(fragile) {
      crate(x+3,y-14,16,12)
      label('!',x+11,y-11,12,red)
    }
    label('ABC'[i],x,29,21,color)
    if(choice===i) rect(x-24,38,48,2,gold)
  })
  const selected=choice??0
  const walk=phase(t,.16,.77),raise=smooth(phase(t,0,.16)),drop=smooth(phase(t,.77,.97))
  const destination=120+selected*59
  const w=10+3*(task.width??3)
  const px=lerp(39,destination-24,walk)
  const endY=ok?(shelves[selected].top?47:74):102
  const boxY=100-raise*17+drop*(endY-83)
  const boxX=px+12
  if(choice!=null && !ok && drop>.6) {
    rect(destination-16,118,35,4,red)
    for(const dx of [-10,10])rect(destination+dx,122,5,4,ink)
  }
  const lift = ok && shelves[selected].top ? drop*36 : 0
  if(lift>0) {
    const left = px-15
    line(left,115,left+30,115-lift,2,ink)
    line(left+30,115,left,115-lift,2,ink)
    rect(left-1,116-lift,35,4,gold)
    rect(left-1,118,35,4,ink)
  }
  worker(px,116-lift,walk*8,(1-raise)*.8,[boxX-2,boxY+8])
  crate(boxX,boxY,w,16)
}

function factory(a,{task,choice,ok,t,waiting,expired}) {
  const {rect,panel,line,text,label,worker,windows,floor}=a
  rect(0,0,320,140,'#73969d')
  windows(6,'#acdef0')
  floor(98,'#a7babc')
  for(let i=0;i<4;i++){
    const x=15+i*90
    rect(x,0,4,10,ink)
    rect(x-10,9,24,4,ink)
    rect(x-8,13,20,3,cream)
  }
  for(const x of [7,261]){
    panel(x,42,50,60,'#537788')
    for(let j=0;j<6;j++) rect(x+8,69+4*j,30,2,ink)
    for(let j=0;j<3;j++) rect(x+6+j*12,50,8,6,j===1?gold:'#b2e7c2')
  }
  const reject=choice===1 || expired
  const press=expired?0:smooth(phase(t,0,.25))*(1-smooth(phase(t,.55,1)))
  const reach=choice===1?24:11
  panel(118,74,31,22,'#284654')
  for(let j=0;j<2;j++){
    const x=121+13*j
    rect(x,72+(choice===j?2*press:0),9,5,j?red:'#75dc8f')
    text(j+1,x+4,86,cream,8)
  }
  worker(100+press*reach,96,press*2,0,[112+press*reach,81-press*9])
  panel(0,96,320,16,'#3b535f')
  for(let i=-16;i<320;i+=16){
    const x=i+(round(waiting*35+t*98)%16)
    panel(x,99,10,10,'#98a7a1')
    rect(x+4,103,3,3,ink)
  }
  for(let x=6;x<320;x+=55) rect(x,112,7,20,ink)
  panel(144,28,75,18,'#385b68')
  for(let x=146;x<216;x+=10)line(x,30,x+5,40,3,gold)
  rect(146,46,5,50,ink)
  rect(211,46,5,50,ink)
  const product=task.part ?? task.detail.trim().split(/\s*·\s*/)
  const symbol=product[0].slice(-1)
  const stamp=product[1].slice(-1)
  const screws=parseInt(product[2])
  const travel=smooth(phase(t,.28,1))
  const x=lerp(lerp(68,180,smooth(phase(waiting,0,.7))),reject?245:292,travel)
  const y=reject?60+31*travel:60
  panel(x-22,y,44,35,'#f6d5a4')
  panel(x-18,y+4,36,18,'#fff5d9','#936541')
  text(symbol+'  '+stamp,x,y+14,ink,13)
  for(let i=0;i<screws;i++) rect(x-17+i*5,y+26,3,4,ink)
  if(choice==null) rect(152,49+round(waiting*35)%41,59,2,'#6dfedf')
  panel(218,118,52,20,'#bb5944')
  label('LOẠI',244,128,44,red)
  label('ĐẠT',290,48,38,green)
  if(choice!=null)rect(160,23,42,5,ok?'#4ee195':'#ff805c')
}

function office(a,{choice,ok,t}) {
  const {rect,panel,line,text,label,worker,windows,floor,plant}=a
  rect(0,0,320,140,'#ecc693')
  windows(4,'#92cfde')
  floor(91,'#cfa576')
  rect(0,86,320,6,'#845b4c')
  plant(306,100)
  plant(14,95)
  panel(7,74,56,23,'#a36249')
  rect(5,74,61,4,'#704839')
  panel(19,50,36,20,ink)
  rect(22,53,30,13,'#93d8cc')
  rect(35,70,4,4,ink)
  for(let i=0;i<3;i++)rect(25,55+4*i,14+i*3,2,'#467c84')
  const dept=Math.floor((choice??0)/2)
  const urgent=choice%2===1
  for(let i=0;i<3;i++){
    const x=132+60*i
    panel(x-25,43,50,58,'#895d48')
    label(['Kế toán','Nhân sự','K.doanh'][i],x,43,52,choice!=null && i===dept?(ok?green:red):ink)
    for(let j=0;j<2;j++) {
      const y=55+j*22
      panel(x-22,y,44,20,j?'#c65242':'#32736d')
      rect(x-16,y+5,32,4,ink)
      text(j?'Khẩn':'Thường',x,y+14,cream,8)
    }
  }
  const walk=phase(t,.14,.76),post=smooth(phase(t,.76,1))
  const x=lerp(55,132+60*dept-23,walk)
  const y=lerp(94,urgent?82:60,post)
  const step=urgent ? 0 : post*17
  if(step) {
    panel(x-13,116-step,26,step+1,'#788886')
    rect(x-13,116-step,26,3,'#edd084')
  }
  const rest=smooth(phase(t,.92,1))
  worker(x,116-step,walk*7,0,[x+11-rest*4,lerp(y+2,103-step,rest)])
  const h=12-round(10*post)
  panel(x+13,y,20,h,cream)
  if(h>6){
    line(x+14,y+1,x+23,y+6,1,'#a28466')
    line(x+31,y+1,x+23,y+6,1,'#a28466')
    if(urgent) rect(x+27,y+2,4,4,red)
  }
}

function delivery(a,{task,choice,t,ok}) {
  const {rect,panel,label,worker,crate,line}=a
  rect(0,0,320,140,'#99c681')
  for(let i=0;i<83;i++)rect(i*53%320,i*47%140,4,2,i%2?'#b8da8e':'#85b477')
  for(let i=0;i<12;i++){
    const x=82+(i%6)*32, y=i<6?41:95
    if(i%3===1) {
      rect(x,y-3,5,11,'#70523e')
      rect(x-7,y-12,19,14,'#518453')
      rect(x-4,y-16,12,16,'#6a9f59')
    } else {
      panel(x-9,y-5,22,17,'#f1d9a7')
      rect(x-11,y-11,26,9,i%2?'#bd6851':'#577c94')
      rect(x-4,y,6,6,ink)
    }
  }
  for(const x of [48,271])rect(x-8,10,17,122,'#546973')
  for(let i=0;i<3;i++){
    const y=18+i*52
    const closed=task.closed===i
    rect(40,y-8,240,17,'#546973')
    for(let x=55;x<268;x+=16)rect(x,y,8,1,'#d6dbbc')
    if(choice===i || (choice!=null && task.valid[i]))rect(48,y-7,224,3,task.valid[i]?'#65e8a2':'#ff9e76')
    label('ABC'[i]+' · '+task.lengths[i]+' km',119,y,58,closed?red:ink)
    if(closed) {
      rect(187,y-9,6,18,red)
      for(let j=0;j<3;j++)rect(187,y-9+j*7,6,3,cream)
    }
  }
  rect(0,62,40,17,'#546973')
  rect(280,62,40,17,'#546973')
  panel(285,31,31,30,'#fff2cf')
  rect(281,26,39,10,'#cd6248')
  rect(296,43,9,18,ink)
  const lane=(choice??1)-1
  const closed=choice===task.closed
  const path=[[17,70],[48,70],[48,70+lane*52],[closed?165:271,70+lane*52]]
  if(!closed)path.push([271,70],[283,70])
  const dist=([x,y],[X,Y])=>Math.abs(x-X)+Math.abs(y-Y)
  let remaining=path.slice(1).reduce((sum,p,i)=>sum+dist(path[i],p),0)*smooth(phase(t,0,closed?1:.78))
  let [x,y]=path[0]
  for(const p of path.slice(1)){
    const length=dist([x,y],p)
    if(length && remaining<length){
      x=lerp(x,p[0],remaining/length)
      y=lerp(y,p[1],remaining/length)
      break
    }
    ;[x,y]=p
    remaining-=length
  }
  const drop=closed ? 0 : smooth(phase(t,.78,1))
  const handY=y-10-Math.sin(Math.PI*drop)*11
  worker(x,y+2,0,0,drop>0 && drop<1 ? [x-9+drop*24,handY+2] : null,1.5)
  for(const dx of [-9,9])panel(x+dx-3,y+3,7,7,'#889ba3')
  rect(x-12,y,24,5,ok?green:'#ea9842')
  line(x+9,y,x+7,y-8,2,ink)
  crate(x-15+drop*31,handY,10,10)
}

const painters={load:warehouse,factory,office,delivery}
export function paintJob(ctx,sprite,frame) {
  ctx.imageSmoothingEnabled=false
  painters[frame.id](studio(ctx,sprite),frame)
}
