import { useState } from 'react'
import { Link } from 'react-router-dom'
import { HeartPulse, MapPin, Shovel } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore.js'
import { japanesePoints } from '../study/studyProgress.js'
import ForceMeter from './ForceMeter.jsx'
import HarvestScene from './HarvestScene.jsx'
import { basePay, qualities, roots, tools, yen } from './lotusRules.js'
import { formatFactor, workStatus } from '../stress/stressRules.js'
import { overloadMessage, stressConfig } from '../stress/stressConfig.js'
import './lotus-work.css'

const rarityNames = {
  Common: 'Phổ biến',
  Uncommon: 'Ít gặp',
  Rare: 'Hiếm',
  Epic: 'Sử thi',
  Legendary: 'Huyền thoại',
}

function LotusGuide() {
  return <section className="lotus-card farm-panel">
    <h2 id="lotus-guide-title">Các loại củ sen</h2>
    <table className="farm-guide" aria-labelledby="lotus-guide-title">
      <thead><tr><th scope="col">Độ hiếm</th><th scope="col">Loại củ</th><th scope="col">Tỷ lệ xuất hiện</th></tr></thead>
      {Object.entries(rarityNames).map(([rarity, name]) => {
        const group = roots.filter((root) => root.rarity === rarity).sort((a, b) => b.chance - a.chance)
        return <tbody key={rarity}>{group.map((root, index) =>
          <tr key={root.name}>
            {index === 0 && <th scope="rowgroup" rowSpan={group.length}><span className={'farm-rank rarity-' + rarity}>{name}</span></th>}
            <td><span className="farm-guide-root"><RootArt root={root} />{root.name}</span></td><td>{root.chance}%</td>
          </tr>)}</tbody>
      })}
    </table>
  </section>
}

function RootArt({ root }) {
  return <img className="root-art" src={'/assets/lotus-roots/' + root.image} alt="" width="54" height="54" />
}

function legendarySound() {
  const Audio = window.AudioContext ?? window.webkitAudioContext
  if (!Audio) return
  const context = new Audio()
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.frequency.setValueAtTime(660, context.currentTime)
  oscillator.frequency.exponentialRampToValueAtTime(990, context.currentTime + 0.25)
  gain.gain.setValueAtTime(0.07, context.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.45)
  oscillator.onended = () => { void context.close() }
  oscillator.start()
  oscillator.stop(context.currentTime + 0.46)
}

function HarvestResult({ result, onContinue, canWork }) {
  const root = roots[result.type]
  const q = qualities.find((entry) => entry.id === result.quality)
  return <section className={'farm-result rarity-' + root.rarity} aria-label="Kết quả thu hoạch">
    <div className="farm-find"><RootArt root={root} />
      <div><small>{rarityNames[root.rarity]} · {q.name}</small><h2>{root.name}</h2></div>
    </div>
    <p>Lực đào <b>{result.force}/100</b> · Sức khỏe <b>−{result.hp}</b></p>
    <dl className="farm-facts">
      <div><dt>Tiền công cơ bản</dt><dd>{yen(result.base)}</dd></div>
      <div><dt>Hệ số loại củ</dt><dd>×{root.factor}</dd></div>
      <div><dt>Hệ số chất lượng</dt><dd>×{q.factor}</dd></div>
      <div><dt>Hệ số Stress đầu lượt</dt><dd>{formatFactor(result.stressMultiplier)}</dd></div>
    </dl>
    <div className="farm-actions"><strong className="farm-payout">+{yen(result.reward)}</strong>
      {canWork && <button className="lotus-button lotus-start" onClick={onContinue}>Tiếp tục đào</button>}
    </div>
  </section>
}

function ToolShop({ farm, extraHp }) {
  const equip = useGameStore((state) => state.equipLotusTool)
  return <section className="lotus-card farm-panel"><h2>Dụng cụ lao động</h2><ul className="farm-tools">
    {tools.map((tool, id) => {
      const owned = farm.owned.includes(id)
      const equipped = farm.equipped === id
      return <li key={tool.name}>
        <Shovel size={20} /><div><strong>{tool.name}</strong><small>{tool.hp + extraHp} sức khỏe/lượt · Vùng hoàn hảo {50 - tool.radius}–{50 + tool.radius}</small></div>
        <button disabled={equipped || (!owned && farm.money < tool.price)} onClick={() => equip(id)}>
          {equipped ? 'Đang trang bị' : owned ? 'Trang bị' : 'Mua · ' + yen(tool.price)}
        </button>
      </li>
    })}
  </ul></section>
}

function Collection({ farm }) {
  const entries = Object.entries(farm.collection)
  const total = entries.reduce((sum, [, entry]) => sum + entry.count, 0)
  const highest = entries.reduce((best, entry) => !best || entry[1].best > best[1].best ? entry : best, null)
  return <>
    <section className="lotus-card farm-panel"><h2>Bộ sưu tập · {entries.length}/6</h2>
      <ul className="farm-collection">{roots.map((root, type) => {
        const entry = farm.collection[type]
        return <li key={root.name}>{entry ? <RootArt root={root} /> : <b aria-hidden="true">?</b>}
          <div><strong>{entry ? root.name : 'Chưa khám phá'}</strong><small>{rarityNames[root.rarity]} · {root.chance}%</small>
            {entry && <small>{entry.count} củ · Cao nhất {yen(entry.best)}</small>}</div>
        </li>
      })}</ul>
    </section>
    <section className="lotus-card farm-panel"><h2>Thống kê lao động</h2>
      <dl className="farm-facts">{[
        ['Đã thu hoạch', total + ' củ'], ['Hoàn hảo', farm.perfect + ' lượt'], ['Bị gãy', farm.broken + ' lượt'],
        ['Tỷ lệ hoàn hảo', (total ? (farm.perfect / total * 100).toFixed(1) : 0) + '%'],
        ['Tổng thu nhập', yen(farm.earnings)], ['Dụng cụ', tools[farm.equipped].name],
        ['Củ có giá trị cao nhất', highest ? roots[highest[0]].name + ' · ' + yen(highest[1].best) : 'Chưa thu hoạch'],
      ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </section>
  </>
}

function HarvestRound({ farm, stress, status }) {
  const points = useGameStore((state) => japanesePoints(state.study))
  const dig = useGameStore((state) => state.digLotus)
  const tool = tools[farm.equipped]
  const [phase, setPhase] = useState('approach')
  const [result, setResult] = useState(null)
  const exhausted = !status.canWork
  const resting = exhausted && phase !== 'pull' && phase !== 'result'
  const scene = resting ? 'rest' : phase

  function stop(force) {
    const receipt = dig(force, stress)
    if (!receipt) {
      setPhase('rest')
      return
    }
    setResult(receipt)
    setPhase('pull')
    if (roots[receipt.type].rarity === 'Legendary') legendarySound()
  }

  function finishScene() {
    setPhase((current) => current === 'approach' ? 'ready' : current === 'pull' ? 'result' : current)
  }

  return <section className="lotus-card farm-panel">
    <p className="farm-summary"><Shovel size={16} /> {result && 'Lượt kế tiếp · '}{tool.name} · {yen(basePay(points))} cơ bản
      {!status.locked && <> · {status.hp} sức khỏe/lượt · Công {formatFactor(status.pay)} · Tốc độ {formatFactor(status.speed)}</>}
    </p>
    <HarvestScene phase={scene} type={result?.type} onDone={finishScene} />
    {scene === 'ready' && <ForceMeter tool={tool} speed={status.speed} onStop={stop} onCancel={() => setPhase('rest')} />}
    {scene === 'result' && <HarvestResult result={result} canWork={status.canWork} onContinue={() => { setResult(null); setPhase('approach') }} />}
    {exhausted && phase !== 'pull' && <div className="farm-notice stress-warning">
      {status.locked ? <><b>Quá tải · Cần giảm Stress xuống dưới {stressConfig.unlockBelow}</b><p>{overloadMessage}</p></> :
        <><HeartPulse size={17} /> Cần {status.hp} sức khỏe để đào. </>}
      <Link to="/game/home">Về phòng trọ nghỉ miễn phí</Link> · <Link to="/game/shop">Đi chợ hồi sức</Link>
    </div>}
    {scene === 'rest' && !exhausted && <button className="lotus-button lotus-start" onClick={() => setPhase('ready')}>Tiếp tục căn lực</button>}
  </section>
}

export default function LotusWork() {
  const farm = useGameStore((state) => state.farm)
  const stress = useGameStore((state) => state.stress)
  const stressState = useGameStore((state) => state.stressState)
  const status = workStatus({ farm, stress, stressState }, tools[farm.equipped])
  const [section, setSection] = useState('Ruộng sen')
  return <div className="farm">
    <header className="farm-header"><small><MapPin size={15} /> Khu thu hoạch</small><h1>Ruộng sen</h1><p>Canh thanh lực rồi nhấn Đào để nhặt củ sen.</p></header>
    <nav className="farm-tabs" aria-label="Khu vực công việc">{['Ruộng sen', 'Dụng cụ', 'Bộ sưu tập'].map((title) =>
      <button key={title} aria-pressed={section === title} onClick={() => setSection(title)}>{title}</button>)}</nav>
    {section === 'Dụng cụ' ? <ToolShop farm={farm} extraHp={status.extraHp} /> : section === 'Bộ sưu tập' ? <Collection farm={farm} /> :
      <><HarvestRound farm={farm} stress={stress} status={status} /><LotusGuide /></>}
  </div>
}
