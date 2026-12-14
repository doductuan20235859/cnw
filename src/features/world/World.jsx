import { mainQuest } from '../../../shared/features/journey/mainQuest.js'
import { QuestButton, QuestLog } from './MainQuest.jsx'
import Routine, { RoutineButton, LateWarning } from './Routine.jsx'
import { gameTime } from '../../../shared/features/journey/calendar.js'
import { Forecast, Sky, WeatherLayer } from './Climate.jsx'
import Fashion from './Fashion.jsx'
import Future from './Future.jsx'
import DistrictLife, { DiaryLink, LocalLife } from './DistrictLife.jsx'
import { FestivalScene } from './Riverside.jsx'
import { weekendChoice, weekendOpen } from '../../../shared/features/journey/life.js'
import { FirstShift, ShiftCard, ShiftGoal, ShiftMarker } from './FirstShift.jsx'
import { ConfirmAction, Destinations } from './District.jsx'
import { district, servicesAt, vendorFor } from '../../../shared/features/journey/district.js'
import { interactionPoint } from './navigation.js'
import { Outside, Preferences } from './Surroundings.jsx'
import { useWorldSound } from './useWorldSound.js'
import { useEffect, useRef, useState, useEffectEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarDays, ChevronDown, DoorOpen, FastForward, Footprints, Hand, Maximize2, Minimize2, House, MapPin, Shirt, ShoppingBag, Trees, X } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore.js'
import { avatars } from '../../../shared/data/characters.js'
import { yen } from '../../../shared/features/job/lotusRules.js'
import { japanesePoints } from '../../../shared/features/study/studyProgress.js'
import { PlayArea, Schedule } from '../journey/Journey.jsx'
import { busy, service } from '../../../shared/features/journey/rules.js'
import { TravelCabinet } from '../travel/Decoration.jsx'
import { StressNotice } from '../stress/StressMeter.jsx'
import RoomScene from '../home/RoomScene.jsx'
import { RoomDialog } from '../home/HomePage.jsx'
import Actor from './Actor.jsx'
import { places, stands } from './paths.js'
import { art, useMotion } from './useMotion.js'
import { WorldContext } from './context.js'
import './world.css'

const diaryPages = {
  journal:'Nhật ký Osaka', practice:'Hội thoại thực hành', mentor:'Đồng nghiệp ở kho',
  weekend:'Cuối tuần bên sông', album:'Album bên sông', family:'Thư từ Việt Nam',
}
const motionKey = 'xkld-world-motion'
const fpsKey = 'xkld-world-fps'

function initialFps() {
  try {
    return localStorage.getItem(fpsKey)==='30' ? 30 : 60
  } catch {
    return 60
  }
}

function initialReducedMotion() {
  try {
    const saved = localStorage.getItem(motionKey)
    if (saved === 'on' || saved === 'off') return saved === 'off'
  } catch {
    // Storage may be blocked in an embedded browser.
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function Dialog({ title, close, exit, children, size='' }) {
  const ref = useRef(null)
  useEffect(()=>{
    const dialog = ref.current
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  useEffect(()=>{ ref.current.scrollTop=0 },[title])
  return <dialog ref={ref} className={'map-panel '+size} aria-label={title}
    onCancel={event=>{ event.preventDefault(); close?.() }}
    onClick={e=>{ if (e.target===ref.current) close?.() }}>
    <div>
      <header className="map-title">
        <strong>{title}</strong>
        {exit && <button onClick={exit}>EXIT <DoorOpen size={16}/></button>}
        {close && <button aria-label="Đóng bảng" onClick={close}><X size={20}/></button>}
      </header>
      <div className="map-body">{children}</div>
    </div>
  </dialog>
}

function Stats({ player, onClick, welcome }) {
  const { farm, stress, study } = useGameStore()
  return <button className="map-stats map-box" onClick={onClick} aria-label="Mở chỉ số nhân vật">
    <img src={avatars.find(a=>a.id===player.avatarId).image} alt=""/>
    <strong><span>{player.name}</span> · {yen(farm.money)}</strong>
    <span className="map-meter">HP <i><b style={{width:farm.health+'%'}}/></i>{farm.health}</span>
    <span className="map-meter">Stress <i><b style={{width:stress+'%'}}/></i>{stress}</span>
    <small>あ　{japanesePoints(study)} / 92 Kana</small>
    {welcome && <em aria-label="Có thư gia đình">!</em>}
  </button>
}

function Dock({ links, open, place, collapsed, toggle }) {
  const [selected,setSelected] = useState(3)
  function move(event) {
    const d = event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0
    if (!d) return
    event.preventDefault()
    event.currentTarget.children[(selected+d+links.length)%links.length].focus()
  }
  const label = collapsed ? 'Mở thanh chức năng' : 'Thu gọn thanh chức năng'
  return <div className="map-tray" data-collapsed={collapsed}>
    <button type="button" className="map-box map-dock-toggle" aria-label={label} title={label}
      aria-controls="map-dock" aria-expanded={!collapsed} onClick={toggle}>
      <ChevronDown size={25} strokeWidth={3} aria-hidden="true"/>
    </button>
    <nav id="map-dock" inert={collapsed} role="toolbar" aria-label="Chức năng" className="map-dock map-box" style={{'--dock-count':links.length}} onKeyDown={move}>
      {links.map(({path,title,icon:Icon},i)=><button key={path} aria-label={title}
        tabIndex={selected===i?0:-1} onFocus={()=>setSelected(i)}
        data-current={path==='/game/'+district[place].action} onClick={()=>open(path)}>
        <b>{i+1}</b><Icon strokeWidth={2.4}/><span>{title}</span>
      </button>)}
    </nav>
  </div>
}

export default function World({ player, links, playerPanel, welcome, classic }) {
  const s = useGameStore()
  const { run, home, farm, travel } = s
  const locked = busy(s)
  const today = gameTime(run)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [dockCollapsed,setDockCollapsed] = useState(false)
  const [sheet, setSheet] = useState('')
  const [food,setFood] = useState(null)
  const [detail, setDetail] = useState(null)
  const [exit, setExit] = useState(false)
  const [failed,setFailed] = useState('')
  const [warning,setWarning] = useState('')
  const route = pathname!=='/game' && pathname!=='/game/'
  function closePanel() {
    setSheet('')
    setDetail(null)
    if (route) navigate('/game',{replace:true})
  }
  const [overview,setOverview] = useState(false)
  const [fps,updateFps] = useState(initialFps)
  function setFps(value) {
    updateFps(value)
    try {
      localStorage.setItem(fpsKey,String(value))
    } catch {
      // The preference still works in this tab.
    }
  }
  const [reduced,updateReduced] = useState(initialReducedMotion)
  function setReduced(value) {
    updateReduced(value)
    try {
      localStorage.setItem(motionKey, value ? 'off' : 'on')
    } catch {
      // Keep the user's choice for this session even when writing fails.
    }
  }
  const paused = !!(route || locked || sheet || detail || exit)
  const motion = useMotion(closePanel, paused, reduced, overview, fps)
  const { place, frame, go, act, skip, cancel, message, setMessage } = motion
  const scene = frame?.place || place
  const sprite = frame || motion.stroll
  const sound = useWorldSound(message)
  const away = place!=='room'
  const panel = (route || locked) && !frame
  const open = path => {
    if (locked || frame) return
    setMessage(null)
    setSheet('')
    navigate(path)
  }

  const site = district[scene]
  function order(id) {
    const vendor = vendorFor(place,id)
    if (!vendor) return
    const confirm = ()=>{ setFood(id); setSheet('order') }
    if (vendor!==place) return go(vendor,confirm)
    closePanel()
    confirm()
  }
  function visitLife(page,destination) {
    setMessage(null)
    if (page==='boutique') destination='boutique'
    if (!destination) return setSheet(page)
    // The service itself only starts once its price has been confirmed.
    if (page==='service') return destination===place ? setSheet(page) : go(destination,()=>setSheet(page),null)
    const work = page==='rush' || page==='load'
    const arrive = work ? ()=>open('/game/job?job=load&rush='+Number(page==='rush')) : ()=>setSheet(page)
    const pose = (page==='practice' && destination!=='classroom') || page==='mentor' ? 'wave' : undefined
    if (destination===place) return motion.enter(arrive,pose)
    go(destination,arrive,pose)
  }
  const quest=mainQuest(s)
  function followMission(action) {
    switch (action) {
      case 'neighbor': return visitStory('alley')
      case 'shift': return visitStory('depot')
      case 'card': return storyHome()
      case 'class': return visitLife('future','classroom')
      case 'home': return visitLife('future','room')
      case 'bank': return choose('/game/bank')
      case 'work': return choose('/game/job')
      case 'plan': return visitLife('future')
    }
  }
  function studyAtHome() {
    act('read','Ngồi học tiếng Nhật',()=>open('/game/study'))
  }
  function readStory() {
    setMessage(null)
    setSheet('story')
  }
  function visitStory(destination) {
    const arrive = destination==='depot' ? ()=>open('/game/job?job=load') : readStory
    if (place===destination) return motion.enter(arrive)
    go(destination,arrive)
  }
  function storyHome() {
    if (place!=='room') return go('room',readStory)
    closePanel()
    readStory()
  }
  function returnFromTrip(close) {
    function unpack() {
      close()
      if (travel.album.length || travel.gifts.length) setSheet('memories')
    }
    if (place!=='room') return go('room',unpack)
    closePanel()
    unpack()
  }
  function localAction() {
    if (servicesAt[site.action]) return setSheet('service')
    if (site.action==='boutique') return visitLife('boutique')
    if (site.action==='classroom') return go('classroom')
    if (site.action==='budget') return motion.enter(()=>setSheet('budget'))
    const show = ()=>open('/game/'+site.action)
    if (site.action==='shop') return show()
    motion.enter(show)
  }
  function choose(path) {
    if (path==='/game/study' && place!=='classroom') return setSheet('learn')
    if (path==='/game/travel' && !travel.summary && place!=='station') return setSheet('station')
    if (path==='/game/bank' && place!=='bank') return go('bank',()=>open(path))
    if (['bank','study','travel'].includes(site.action) && path==='/game/'+site.action) return localAction()
    open(path)
  }

  const shortcut = useEffectEvent(event=>{
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    if (exit) {
      if (event.key!=='Escape') event.stopImmediatePropagation()
      return
    }
    if (document.querySelector('dialog[open]') || event.target.closest?.('input,textarea,select,[contenteditable]')) return
    if (frame && event.key==='Escape') { cancel(); return }
    if (panel || sheet || frame || detail) return
    if (/^[1-9]$/.test(event.key) && Number(event.key)<=links.length) {
      event.preventDefault()
      choose(links[Number(event.key)-1].path)
    }
  })
  useEffect(()=>{
    const handle = e=>shortcut(e)
    window.addEventListener('keydown',handle,true)
    return ()=>window.removeEventListener('keydown',handle,true)
  },[])

  function walkOnMap(event) {
    if (paused || frame || failed===scene || event.target.closest('button,a,input,select,textarea')) return
    // The camera can be scrolled or zoomed. Use the full painted map's rect.
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    motion.walkTo([(event.clientX-left)*100/width,(event.clientY-top)*100/height])
  }

  function interact(item) {
    if (frame || locked) return
    if (item.slot==='bed') return setSheet('routine')
    if (item.slot==='desk' || item.id==='chair') return setSheet('learn')
    if (interactionPoint(item)) {
      motion.visit(item,()=>inspect(item))
    } else inspect(item)
  }

  function inspect(item) {
    if (item.id==='wardrobe') return setSheet('closet')
    if (item.id==='dining' || item.id==='fridge') return setSheet('meal')
    if (Object.hasOwn(home.lights,item.id)) return s.toggleRoomLight(item.id)
    setDetail(item)
  }

  function askExit() {
    cancel()
    setWarning('')
    setExit(true)
  }
  function leave() {
    if (s.pending) return setWarning('Đang lưu hành trình. Hãy chờ đồng bộ xong.')
    if (s.cloudUser) {
      if (!s.cloudVersion || s.syncBlocked) return setWarning('Chưa xác minh được bản lưu trên máy chủ.')
      return navigate('/',{replace:true})
    }
    // Keep the game open if a guest save could not be verified.
    try {
      const saved = JSON.parse(localStorage.getItem(useGameStore.persist.getOptions().name))?.state
      const profile = saved?.guestPlayer
      if (JSON.stringify(profile)!==JSON.stringify(player) ||
        ['run','archives','study','farm','home','bank','travel','stress','stressState'].some(k=>JSON.stringify(saved?.[k])!==JSON.stringify(s[k]))) {
        throw new Error()
      }
    } catch {
      setWarning('Chưa xác minh được ô lưu. Hãy tiếp tục chơi trong tab này và kiểm tra dung lượng lưu trữ.')
      return
    }
    navigate('/',{replace:true})
  }
  const actor = <Actor outfit={run.wardrobe} onStep={sound.onStep} reduced={reduced} avatar={player.avatarId} frame={sprite} place={scene} stand={stands[scene]} message={message}/>
  const title = run.ending?'Kết thúc':run.closing?'Chốt tuần':run.shift?'Ca làm việc':travel.active?'Chuyến đi':
    links.find(l=>pathname.startsWith(l.path))?.title || 'Hành trình'
  const walkError = service(s,'walk',undefined,true).error
  const mealError = service(s,'meal',undefined,true).error
  const cookError = service(s,'cook',undefined,true).error
  const cover = failed===scene
  const exitButton = <button className="map-box map-exit" onClick={askExit}>EXIT <DoorOpen size={16}/></button>
  return <WorldContext.Provider value={{ act, go, closePanel, place, order, returnFromTrip, storyHome, visitLife, studyAtHome }}>
    <div className="lotus-app map-game" style={overview?{'--scenery':'url("'+art[scene]+'")'}:undefined}>
      <main className="map-frame" data-overview={overview} data-reduced={reduced}>
        <header className="map-head" data-moving={!!frame}>
          <Stats player={player} welcome={welcome} onClick={()=>{if (!frame) setSheet('stats')}}/>
          <button className="map-box map-calendar" disabled={!!frame} onClick={()=>setSheet('schedule')}>
            {weekendOpen(run) && !weekendChoice(run) && <span className="life-alert" aria-label="Đang có hội cuối tuần">!</span>}
            <strong>{places[scene]}</strong>
            <span className="osaka-chip">{today.weekday} {today.short} · {today.time} <Sky sky={today.sky} size={14}/> {today.temperature}°</span>
            <small><CalendarDays size={13}/> Tuần {run.week} · {run.left}/20 lượt</small>
          </button>
          {exitButton}
        </header>
        <section className="map-scene" data-moving={!!frame} aria-label={places[scene]}>
          <div className="map-camera">
          <div className="map-art" onClick={walkOnMap} style={{'--actor-width':site.approach?site.scale+'cqh':undefined}} inert={!!frame} data-reduced={reduced}
            data-light={today.light}>
            {scene==='room' ? <RoomScene home={home} onInteract={interact}>
              {run.firstShift?.card==='wall' && <ShiftCard open={readStory}/>}
              {actor}
            </RoomScene> :
              <><img key={scene} className="map-backdrop" draggable={false} src={art[scene]} alt={places[scene]}
                onLoad={()=>setFailed('')} onError={()=>setFailed(scene)}/>
                {['alley','park'].includes(scene) && !cover && <Outside fps={fps} place={scene} greeting={sprite?.pose==='wave'} paused={paused || overview} reduced={reduced}/>}
                {scene==='river' && !cover && <FestivalScene run={run} reduced={reduced || paused}/>}
                {actor}</>}
            {motion.target && !frame && <span className="map-target" aria-hidden="true"
              style={{left:motion.target[0]+'%',top:motion.target[1]+'%'}}/>}
            {!cover && <WeatherLayer scene={scene} sky={today.sky} season={today.season}/>}
            {today.season==='Xuân' && ['room','park'].includes(scene) && !cover && <div className="petals" aria-hidden="true">
              {[0,1,2,3,4,5,6,7].map(n=><i key={n} style={{'--p':n}}/>)}
            </div>}
          </div>
          </div>
          {cover && <strong className="map-missing">Không tải được cảnh. Bạn có thể về phòng.</strong>}
          {!frame && <div className="map-local">
            <button className="map-zoom" onClick={()=>setOverview(!overview)} aria-label={overview?'Toàn màn hình':'Xem toàn cảnh'}>{overview?<Maximize2/>:<Minimize2/>}</button>
            {reduced && <button onClick={()=>{setOverview(false);setReduced(false)}}><Footprints/> Bật chuyển động</button>}
            <QuestButton quest={quest} open={()=>setSheet('missions')}/>
            <RoutineButton run={run} today={today} show={()=>setSheet('routine')}/>
            {!cover && <LocalLife place={scene} run={run} visit={visitLife}/>}
            {scene==='room' && <button onClick={()=>setSheet('closet')}><Shirt/> Tủ đồ</button>}
            {scene==='market' && !cover && <button className="map-action" onClick={()=>visitLife('boutique')}><ShoppingBag/> Tiệm thời trang</button>}
            <ShiftMarker place={scene} story={run.firstShift} open={readStory}/>
            {scene==='room' && <button onClick={()=>setSheet('places')}><DoorOpen/> Ra ngoài</button>}
            {scene==='park' && !cover && <button onClick={()=>setSheet('walk')}><Footprints/> Đi bộ</button>}
            {scene==='alley' && !cover && <button onClick={()=>run.firstShift?.accepted ? visitStory('alley') : act('greet','Chào hàng xóm')}><Hand/> Chào</button>}
            {scene==='alley' && <button onClick={()=>go('park')}><Trees/> Công viên</button>}
            {scene==='park' && <button onClick={()=>go('alley')}><MapPin/> Về ngõ</button>}
            {site.approach && !cover && <button className="map-action" onClick={localAction}><Hand/> {site.button}</button>}
            {away && <button onClick={()=>setSheet('places')}><MapPin/> Khu phố</button>}
            {away && <button onClick={()=>go('room')}><House/> Về phòng</button>}
          </div>}
          {message && !frame && <button role="status" className="map-message map-box" onClick={()=>setMessage(null)}>
            {message.dialogue?.map((line,i)=><span key={i}>{i?'Gia đình':'Bạn'} · {line}</span>)}
            {message.text}　×
          </button>}
        </section>
        <footer className="map-foot">
          {frame ? <div className="map-running map-box"><strong role="status">{frame.label}</strong>
            {!s.pending && !frame.committed && <button onClick={cancel}>Hủy</button>}
            <button disabled={!!s.pending} onClick={skip}><FastForward size={16}/> {s.pending?'Đang lưu…':'Bỏ qua'}</button></div> :
            <Dock links={links} open={choose} place={place} collapsed={dockCollapsed}
              toggle={()=>setDockCollapsed(value=>!value)}/>}
        </footer>
      </main>
      {panel && <Dialog title={title} size="large" exit={askExit} close={locked?null:closePanel}>
        {!locked && pathname==='/game/home' && away ?
          <div className="map-picks"><button onClick={()=>go('room')}><House/> Về phòng trọ để sinh hoạt <ArrowRight/></button></div> :
          <div className="lotus-main">
            {!locked && pathname==='/game/travel' && <button className="map-link" onClick={()=>{closePanel();setSheet('places')}}><MapPin size={18}/> Khu phố · Đi lại miễn phí</button>}
            <PlayArea/>
          </div>}
        <StressNotice/>
      </Dialog>}
      {sheet && !panel && !frame && <Dialog size={sheet==='places'?'atlas-panel':['boutique','closet'].includes(sheet)?'fashion-panel':''} title={{
        missions:'Nhiệm vụ chính',routine:'Sinh hoạt và sức khỏe',boutique:'Tiệm thời trang · Namba',closet:'Tủ đồ của bạn',future:'Ngã rẽ tương lai',
        ...diaryPages,story:'Ca đầu tiên ở Osaka',memories:'Kỷ niệm du lịch',order:'Xác nhận món',service:site.button,learn:'Học tiếng Nhật',station:'Du lịch',budget:'Ngân sách',stats:'Hồ sơ',schedule:'Lịch tuần',places:'Khu phố · Miễn phí',walk:'Đi bộ công viên',meal:'Bữa ăn'}[sheet]} close={closePanel}>
        {sheet==='stats' && <>{playerPanel}
          <Preferences fps={fps} setFps={setFps} reduced={reduced} setReduced={setReduced} {...sound}/>
        </>}
        {sheet==='missions' && <QuestLog quest={quest} follow={followMission} pending={!!s.pending}/>}
        {sheet==='routine' && <Routine today={today} act={act} visit={visitLife} study={studyAtHome}/>}
        {sheet==='future' && <Future visit={visitLife} close={closePanel}/>}
        {['closet','boutique'].includes(sheet) && <Fashion act={act} key={sheet} shop={sheet==='boutique'} today={today} visit={visitLife}
          avatar={player.avatarId} furniture={()=>open('/game/home?tab=owned')}/>}
        {sheet==='schedule' && <><Forecast today={today} visit={visitLife}/><ShiftGoal open={readStory}/><DiaryLink run={run} visit={visitLife}/><Schedule/></>}
        {Object.hasOwn(diaryPages,sheet) && <DistrictLife key={sheet} page={sheet} visit={visitLife} avatar={player.avatarId} act={act}/>}
        {sheet==='story' && <FirstShift visit={visitStory} home={storyHome} close={closePanel}/>}
        {sheet==='places' && <Destinations place={place} go={go}/>}
        {sheet==='memories' && <div className="room-page"><TravelCabinet/></div>}
        {sheet==='order' && <ConfirmAction id={'food:'+food} act={act}/>}
        {sheet==='service' && <ConfirmAction id={site.action} act={act}/>}
        {sheet==='budget' && <><strong>Số dư {yen(farm.money)} · Nợ {yen(s.bank.debt)}</strong><Schedule readOnly/></>}
        {sheet==='learn' && <div className="map-picks">
          {place==='room' && <LateWarning run={run} minutes={45}/>}
          {place==='room' ? <button onClick={studyAtHome}>Ngồi học tại {home.equipped.desk?'bàn học':'bàn thấp'} · 45 phút <ArrowRight/></button>
            : <button onClick={()=>open('/game/study')}>Tự học tại chỗ <ArrowRight/></button>}
          {place==='room' && <button onClick={()=>open('/game/study')}>Xem giáo trình</button>}
          <button onClick={()=>go('classroom',()=>open('/game/study'))}>Đến lớp tiếng Nhật <ArrowRight/></button>
        </div>}
        {sheet==='station' && <div className="map-picks">
          <p>Đến ga miễn phí. Chỉ trừ tiền vé khi xác nhận khởi hành.</p>
          <button onClick={()=>go('station',()=>open('/game/travel'))}>Đến ga tàu điện <ArrowRight/></button>
          <button onClick={()=>setSheet('places')}><MapPin/> Khám phá khu phố</button>
        </div>}
        {sheet==='walk' && <div className="map-picks">
          <p>Đi một vòng quanh công viên rồi nghỉ ở ghế dưới cây anh đào.</p>
          <LateWarning run={run} turns={1}/>
          <button disabled={!!walkError} onClick={()=>act('walk','Đi bộ công viên')}><Footprints/>
            {walkError || 'Đi bộ · −4 HP · −'+Math.min(s.stress,12)+' Stress · 1 lượt'}</button>
        </div>}
        {sheet==='meal' && <div className="map-picks">
          <button disabled={!!mealError} onClick={()=>act('meal','Ăn cơm tại bàn')}>Ngồi ăn cơm · {mealError || '300 ¥ · 30 phút · +'+Math.min(16,100-farm.health)+' HP'}</button>
          <button onClick={studyAtHome}>Ngồi học · 45 phút</button>
          {today.evening && <p className="routine-warning">Còn {today.remaining} phút đến 23 giờ. Dùng hết thời gian sẽ tăng 8 Stress.</p>}
          <button onClick={()=>open('/game/shop')}>Đi chợ <ArrowRight/></button>
          <button disabled={!!cookError} onClick={()=>act('cook','Nấu cơm')}>Nấu cơm · {cookError || '600 ¥ · 1 lượt · +'+Math.min(100-farm.health,32)+' HP'}</button>
        </div>}
      </Dialog>}
      {detail && <div className="room-page"><RoomDialog item={detail} player={player} home={home} farm={farm}
        onClose={()=>setDetail(null)} onChange={async (item,action)=>{
          const result = await s.changeFurniture(item.id,action)
          setMessage({text:result.error || 'Đã cập nhật nội thất'})
          setDetail(null)
        }}/></div>}
      {exit && <Dialog title="Thoát về menu?" close={()=>setExit(false)}>
        <div className="map-picks">
          <p>{run.shift?'Giữ ca hiện tại. Đồng hồ nhà máy vẫn chạy.':travel.active?
            'Giữ chuyến đang đi. Thao tác dở trong trò chơi nhỏ có thể mất.':route?
            'Tiến trình đã ghi sẽ được giữ lại. Bài tập, ca thử và dữ liệu chưa xác nhận có thể mất.':'Tiếp tục từ địa điểm đã đến gần nhất.'}</p>
          {warning && <p role="alert">{warning}</p>}
          <button onClick={()=>setExit(false)}>Tiếp tục chơi</button>
          <button disabled={!!s.pending} onClick={leave}>{s.pending?'Đang lưu…':'Về menu'} <DoorOpen/></button>
          {!locked && !route && <button onClick={classic}>Dùng giao diện cũ</button>}
        </div>
      </Dialog>}
    </div>
  </WorldContext.Provider>
}
