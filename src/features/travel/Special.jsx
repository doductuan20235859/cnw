import { useEffect, useEffectEvent, useState } from 'react'
import { clamp, stars } from '../../../shared/features/travel/games.js'
import './special.css'

// Derive each board from the saved trip seed, including after a reload.
function draw(seed, index, range) {
  let n = (seed + Math.imul(index+1, 0x9e3779b9)) | 0
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d)
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b)
  return ((n ^ (n >>> 16)) >>> 0) % range
}
const list = (n,fn)=>Array.from({length:n},(_,i)=>fn(i))
function useTimer(fn,ms) {
  const step = useEffectEvent(fn)
  useEffect(()=>{
    if (!ms) return
    const timer = setInterval(()=>step(),ms)
    return ()=>clearInterval(timer)
  },[ms])
}
function useArrows(press) {
  const touch = useEffectEvent(press)
  useEffect(()=>{
    function handle(e) {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return
      e.preventDefault()
      if (!e.repeat) touch(e.key==='ArrowLeft'?0:1,e.type==='keydown')
    }
    window.addEventListener('keydown',handle)
    window.addEventListener('keyup',handle)
    return ()=>{
      window.removeEventListener('keydown',handle)
      window.removeEventListener('keyup',handle)
    }
  },[])
}

function Boat({rand,done}) {
  const [x,move] = useState(50)
  const [tick,time] = useState(0)
  const [dir,steer] = useState(0)
  const [score,add] = useState(0)
  const round = Math.floor(tick/100), gate = 18+rand(round,65)
  const drift = rand(round+5,2)?1:-1
  useArrows((j,down)=>steer(down?2*j-1:0))
  useTimer(()=>{
    const next = clamp(x+dir*1.4+drift*.22,4,96)
    move(next)
    if (tick%100===99) {
      const d = Math.abs(next-gate)
      const total = score+(d<=6?20:d<=11?10:0)
      if (round===4) return done(total)
      add(total)
    }
    time(tick+1)
  },30)
  return <>
    <b>Cổng {round+1}/5 · Dòng nước {drift>0?'→':'←'} · {score} điểm</b>
    <div className="sp-lake">
      <span style={{left:x+'%',top:'82%'}}>🚣</span>
      {[-9,9].map(dx=><span key={dx} style={{left:gate+dx+'%',top:(tick%100)*.82+'%'}}>🛟</span>)}
    </div>
    <div className="sp-row">{[-1,1].map(d=><button key={d} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);steer(d)}} onLostPointerCapture={()=>steer(0)}>{d===1?'Phải →':'← Trái'}</button>)}</div>
  </>
}

function Weave({rand,done}) {
  const [seconds,time] = useState(8)
  const [hint,review] = useState(false)
  const [board,set] = useState({})
  useTimer(()=>time(seconds-1),seconds?1000:0)
  const missing = list(16,i=>i).sort((a,b)=>rand(a+20,999)-rand(b+20,999)).slice(0,10)
  const parts = ['✿','◆','❆','☀']
  return <>
    <b>{seconds?'Ghi nhớ · '+seconds+'s':'Bấm từng ô để đổi họa tiết'}</b>
    <div className="sp-grid">{list(16,i=>{
      const fixed = seconds>0 || !missing.includes(i)
      const value = fixed ? rand(i,4) : board[i]
      return <button key={i} disabled={fixed} onClick={()=>set({...board,[i]:((value??-1)+1)%4})}>{parts[value] || '?'}</button>
    })}</div>
    <button disabled={hint || seconds>0} onClick={()=>{review(true);time(8)}}>Xem lại · −10 điểm</button>
    <button disabled={seconds>0} onClick={()=>done(Math.max(0,missing.filter(i=>board[i]===rand(i,4)).length*10-(hint?10:0)))}>Nộp mẫu</button>
  </>
}

function Rhythm({rand,done}) {
  const [start] = useState(()=>performance.now())
  const [ms,time] = useState(0)
  const [hits,set] = useState({})
  const beat = Math.max(0,Math.floor((ms-500)/1000))
  const lane = rand(beat,2)
  const score = Object.values(hits).reduce((a,b)=>a+b,0)
  function hit(j) {
    if (hits[beat]!=null) return
    const delta = Math.abs(performance.now()-start-1000*(beat+1))
    set({...hits,[beat]:j!==lane?0:delta<=150?10:delta<=350?5:0})
  }
  useArrows((j,down)=>{if(down)hit(j)})
  useTimer(()=>{
    const elapsed = performance.now()-start
    if (elapsed>=10500) return done(score)
    time(elapsed)
  },20)
  return <>
    <b>Nhịp {beat+1}/10 · {score} điểm</b>
    <div className="sp-row sp-night">{['←','→'].map((arrow,j)=><button key={j} onPointerDown={()=>hit(j)} onClick={e=>{if(!e.detail)hit(j)}}>
      {lane===j && <i style={{transform:'scale('+Math.max(.1,1+(1000*(beat+1)-ms)/500)+')'}}/>}
      <strong>{hits[beat]!=null && lane===j?'+'+hits[beat]:arrow}</strong></button>)}</div>
  </>
}

// The train enters from the left, following a continuous winding track.
const route = [0,1,2,3,7,6,5,4,8,9,10,11,15,14,13,12]
const corners = ['─','│','┌','┐','┘','└']
const solution = [0,0,0,3,2,0,0,4,5,0,0,3,0,0,0,4]
const rotate = (v,d)=>v<2?1-v:2+(v-2+d+4)%4
function Train({rand,done}) {
  const [board,set] = useState(()=>{
    const tiles = [...solution]
    for (let j=0;j<10;j++) {
      const k = rand(j,16)
      tiles[k] = rotate(tiles[k],-1)
    }
    return tiles
  })
  const [turn,count] = useState(0)
  const reached = route.findIndex(i=>board[i]!==solution[i])
  const length = reached<0 ? 16 : reached
  const stations = [3,7,11,15]
  const score = stations.filter(i=>i<length).length*20+(length===16 && turn<=10?20:0)
  return <>
    <b>{12-turn} lần xoay · {score} điểm</b>
    <div className="sp-grid">{board.map((v,i)=>{
      const j = route.indexOf(i)
      return <button key={i} disabled={turn===12 || length===16} aria-pressed={j<length} onClick={()=>{
        set(board.map((x,k)=>k===i?rotate(x,1):x));count(turn+1)
      }}>{corners[v]}<small>{i===0?'→':stations.includes(j)?stations.indexOf(j)+1:''}</small></button>
    })}</div>
    <button onClick={()=>done(score)}>Chốt tuyến</button>
  </>
}

function Deer({rand,done}) {
  const [round,next] = useState(0)
  const [step,set] = useState(0)
  const [score,add] = useState(0)
  const order = [0,1,2,3,4], end = 4+round
  const target = rand(round+200,5)
  for (let j=2;j<Math.min(step+1,end);j++) {
    const a = rand(round*20+j,5), b = (a+1+rand(round*20+j+8,4))%5
    ;[order[a],order[b]] = [order[b],order[a]]
  }
  useTimer(()=>set(step+1),step<end?850:0)
  function choose(i) {
    const total = score+(i===target?20:0)
    if(round===4) return done(total)
    add(total);next(round+1);set(0)
  }
  return <>
    <b>Vòng {round+1}/5 · {score} điểm · {step===end?'Tìm hươu '+(target+1):'Quan sát các chú hươu'}</b>
    <div className="sp-park">{list(5,i=><button key={i} disabled={step<end} style={{left:order.indexOf(i)*20+'%'}} onClick={()=>choose(i)}>🦌{step<2?i+1:'?'}</button>)}</div>
  </>
}

function Postcard({rand,done}) {
  const parts = ['🏔️ Núi','🏝️ Đảo','🌊 Mặt biển','⛩️ Cổng','⛵ Thuyền']
  const [layers,set] = useState([])
  const [selected,pick] = useState(null)
  const zones = ['Trái','Giữa','Phải']
  return <>
    <div className="sp-post">{parts.map((name,i)=><span key={i} style={{left:rand(i,3)*33+'%',top:i*18+'%'}}>{name}</span>)}</div>
    <b>Lớp {Math.min(5,layers.length+1)}/5 · Chọn vật rồi chọn vùng theo mẫu từ trên xuống</b>
    <div className="jp-wrap">{[3,0,4,2,1].map(i=><button key={i} aria-pressed={selected===i} disabled={layers.some(l=>l.i===i)} onClick={()=>pick(i)}>{parts[i]}</button>)}</div>
    <div className="jp-wrap">{zones.map((zone,j)=><button key={j} disabled={selected===null} onClick={()=>{set([...layers,{i:selected,j}]);pick(null)}}>{zone}</button>)}</div>
    <p>{layers.map(l=>parts[l.i]+' · '+zones[l.j]).join(' / ')}</p>
    <button disabled={!layers.length} onClick={()=>{set(layers.slice(0,-1));pick(null)}}>Hoàn tác</button>
    <button disabled={layers.length<5} onClick={()=>done(layers.reduce((sum,l,k)=>sum+10*Number(l.i===k)+10*Number(l.j===rand(l.i,3)),0))}>Gửi ảnh</button>
  </>
}

function Snow({rand,done}) {
  const [balls,save] = useState([])
  const [order,set] = useState([])
  const [size,grow] = useState(0)
  const [rolling,roll] = useState(false)
  const target = i=>85-25*i+rand(i,7)
  function release() {
    if(!rolling) return
    save([...balls,size]);grow(0);roll(false)
  }
  useTimer(()=>size>=110?release():grow(size+1),rolling?26:0)
  if(balls.length<3) return <>
    <b>Khối {balls.length+1} · Mẫu {target(balls.length)} cm · Hiện tại {size} cm</b>
    <div className="sp-snow"><div style={{width:size,height:size}}/></div>
    <button style={{touchAction:'none'}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);roll(true)}} onLostPointerCapture={release}
      onKeyDown={e=>{if(e.code==='Space')roll(true)}} onKeyUp={release}>Giữ để lăn, thả để dừng</button>
  </>
  return <>
    <p>Chọn từ dưới lên, khối lớn trước</p>
    <div className="sp-snow">{order.map(i=><div key={i} style={{width:balls[i],height:balls[i]}}/>)}</div>
    <div className="jp-wrap">{[1,2,0].map(i=><button key={i} disabled={order.includes(i)} onClick={()=>set([...order,i])}>{balls[i]} cm</button>)}</div>
    <button disabled={order.length<3} onClick={()=>done(balls.reduce((sum,b,i)=>{
      const diff = Math.abs(b-target(i))/target(i)
      return sum+(diff<=.1?30:diff<=.2?15:0)
    },order.every((v,i)=>!i || balls[v]<=balls[order[i-1]])?10:0))}>Hoàn thành</button>
  </>
}

function Shells({rand,done,audio}) {
  const [round,next] = useState(0)
  const [step,set] = useState(-1)
  const [index,press] = useState(0)
  const [score,add] = useState(0)
  const length = 3+round
  const note = i=>rand(round*10+i,4)
  function sound(j) {
    if (!audio) return
    const osc = audio.createOscillator(), gain = audio.createGain()
    osc.frequency.value = [330,440,554,660][j]
    gain.gain.value=.12
    gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.38)
    osc.connect(gain).connect(audio.destination)
    osc.start();osc.stop(audio.currentTime+.4)
  }
  useTimer(()=>{
    if ((step+1)%2===0) sound(note((step+1)/2))
    set(step+1)
  },step<length*2-1?340:0)
  const playing = step<length*2-1
  function choose(j) {
    sound(j)
    const ok = note(index)===j
    if (ok && index+1<length) return press(index+1)
    const total = score+(ok?20:0)
    if(round===4) return done(total)
    add(total);next(round+1);press(0);set(-1)
  }
  return <>
    <b>Vòng {round+1}/5 · {score} điểm · {playing?'Lắng nghe':'Lặp lại '+index+'/'+length}</b>
    <div className="sp-shells">{['◆','★','●','▲'].map((shape,j)=><button key={j} disabled={playing} aria-pressed={step>=0 && step%2===0 && j===note(step/2)} onClick={()=>choose(j)}>🐚 {shape}</button>)}</div>
  </>
}

const games = {
  fuji:[Boat,'Giữ ← hoặc → để đưa thuyền vào giữa 5 cặp phao.'],
  kyoto:[Weave,'Ghi nhớ trong 8 giây và điền 10 ô còn thiếu.'],
  osaka:[Rhythm,'Gõ ← hoặc → khi vòng sáng trùng vòng trắng. Có 10 nhịp.'],
  tokyo:[Train,'Xoay từng ô. Đi từ trái trên, uốn theo từng hàng qua ga 1–4 và ra bên trái.'],
  nara:[Deer,'Nhớ số của 5 chú hươu và theo dõi khi chúng đổi chỗ.'],
  hiroshima:[Postcard,'Ghép 5 lớp tranh Miyajima theo mẫu từ xa đến gần.'],
  hokkaido:[Snow,'Giữ để lăn 3 khối tuyết đúng kích thước, sau đó xếp người tuyết.'],
  okinawa:[Shells,'Ghi nhớ chuỗi âm thanh và ký hiệu rồi bấm lại.'],
}
export default function Special({trip,finish}) {
  const [Game,hint] = games[trip.place]
  const [mode,start] = useState('')
  const [score,set] = useState(null)
  const [audio,enable] = useState(null)
  useEffect(()=>()=>{audio?.close()},[audio])
  function play(value) {
    if(trip.place==='okinawa' && !audio && window.AudioContext) enable(new AudioContext())
    start(value);set(null)
  }
  return <>
    <p>{hint}</p>
    {score!==null && <b>{mode==='trial'?'Tập thử':'Kết quả'} · {score}/100 · {stars(score)} sao</b>}
    {score!==null && mode==='real' ? <button className="jp-primary" onClick={()=>finish({score})}>Ghi kết quả · −{2*stars(score)} Stress khi về</button>
      : !mode || score!==null ? <div className="jp-wrap"><button onClick={()=>play('trial')}>Tập thử</button><button className="jp-primary" onClick={()=>play('real')}>Chơi tính điểm</button></div>
      : <Game audio={audio} rand={(i,n)=>draw(trip.seed,i,n)} done={set}/>}
  </>
}
