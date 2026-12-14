import { WorldContext } from '../world/context.js'
import { useContext, useEffect, useState } from 'react'
import { Phone, Timer } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore.js'
import { tools } from '../../../shared/features/job/lotusRules.js'
import { stressConfig as config } from '../../../shared/features/stress/stressConfig.js'
import { remaining, workStatus } from '../../../shared/features/stress/stressRules.js'

function timerLabel(seconds) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
}

function useNow(until) {
  const [now, setNow] = useState(Date.now)
  const running = until > now
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [running, until])
  return [now, () => setNow(Date.now())]
}

export function Entertainment({ id, onDone }) {
  const world = useContext(WorldContext)
  const last = useGameStore(s => s.stressState.lastEntertainmentAt)
  const relax = useGameStore(s => s.relaxAtHome)
  const stress = useGameStore(s => s.stress)
  const [now] = useNow((last ?? 0) + config.cooldown.entertainment)
  const seconds = remaining(last, config.cooldown.entertainment, now)
  const device = config.entertainment[id]
  return <>
    <button className="room-primary" disabled={!stress || !!seconds}
      onClick={async () => { if (world) world.act(id,device.label)
        else if (await relax(id)) onDone() }}>{device.label} · −{device.recovery} Stress</button>
    <small>{seconds ? 'Giải trí tiếp sau '+timerLabel(seconds) : !stress ? 'Bạn đã hoàn toàn thư giãn.' : 'Các thiết bị giải trí dùng chung thời gian chờ 5 phút.'}</small>
  </>
}

export default function RoomRecovery() {
  const world = useContext(WorldContext)
  const farm = useGameStore(s => s.farm)
  const stress = useGameStore(s => s.stress)
  const stressState = useGameStore(s => s.stressState)
  const relax = useGameStore(s => s.relaxAtHome)
  const emergencyRest = useGameStore(s => s.emergencyRest)
  const [conversation, setConversation] = useState(null)
  const [finished, setFinished] = useState(false)
  const { lastFamilyCallAt, emergencyUntil } = stressState
  const low = useGameStore(s => s.run.challenge && s.farm.health < 20)
  const { canWork, locked } = workStatus({ farm, stress, stressState }, tools[farm.equipped])
  const [now, refresh] = useNow(Math.max((lastFamilyCallAt ?? 0) + config.cooldown.call, emergencyUntil ?? 0))
  const callWait = remaining(lastFamilyCallAt, config.cooldown.call, now)
  const started = emergencyUntil != null
  const wait = started ? Math.max(0, Math.ceil((emergencyUntil - now) / 1000)) : 0
  async function call() {
    if (world) return world.act('call','Gọi về nhà')
    const result = await relax('call')
    refresh()
    if (result) setConversation(result.dialogue)
  }
  return <section className="lotus-card stress-room">
    <div className="room-row">
      <div><h2>Gọi về gia đình</h2>
        <p>Miễn phí · −{config.callRecovery} Stress · Mỗi 10 phút</p>
      </div>
      <button type="button" disabled={!stress || !!callWait} onClick={call}>
        <Phone size={16}/> {callWait ? 'Gọi lại sau '+timerLabel(callWait) : !stress ? 'Đã thư giãn' : 'Gọi về nhà'}
      </button>
    </div>
    {conversation && <blockquote role="status">
      <p><b>Bạn</b> · {conversation[0]}</p>
      <p><b>Gia đình</b> · {conversation[1]}</p>
    </blockquote>}
    {(!canWork || low) && <div className="room-row emergency">
      <div><h2>Nghỉ khẩn cấp</h2>
        <p>Miễn phí · {config.cooldown.emergency / 1000} giây · Hồi tối thiểu {config.emergencyHealth} HP{locked && ' và hạ Stress xuống '+config.emergencyStress}.</p>
      </div>
      <button type="button" className="room-primary" disabled={!!wait} onClick={async () => {
        if (world) return world.act(started?'recover':'emergency',started?'Hồi sức':'Nghỉ khẩn cấp')
        if (await emergencyRest(started)) setFinished(started)
        refresh()
      }}>
        <Timer size={16}/>{wait ? 'Đang nghỉ '+timerLabel(wait) : started ? 'Hoàn tất nghỉ' : 'Nghỉ khẩn cấp'}
      </button>
    </div>}
    {finished && canWork && <p role="status">Đã nghỉ xong. Bạn có thể trở lại ruộng sen.</p>}
  </section>
}
