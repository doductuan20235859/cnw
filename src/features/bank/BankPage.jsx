import FamilyLetter from './FamilyLetter.jsx'
import { useState } from 'react'
import { ArrowRight, Award, Check, CircleDollarSign, House, LayoutDashboard, LockKeyhole, Mail, ReceiptText, Trophy } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore.js'
import { tools, yen } from '../../../shared/features/job/lotusRules.js'
import { japanesePoints } from '../../../shared/features/study/studyProgress.js'
import { completionMessage, debtMilestones, familyStage, journeyComplete, letters, lockedMessage, stages } from '../../../shared/features/bank/bankRules.js'
import BankHistory, { BankStats } from './BankHistory.jsx'
import PaymentForm, { BankDialog } from './PaymentForm.jsx'
import './bank.css'

const tabs = [
  ['overview', 'Tổng quan', LayoutDashboard],
  ['debt', 'Trả nợ', CircleDollarSign],
  ['family', 'Gia đình', House],
  ['history', 'Lịch sử giao dịch', ReceiptText],
]

function DebtProgress({ bank, expanded, onOpen }) {
  const percent = Math.floor(bank.paid * 10000 / bank.initialDebt) / 100
  const current = debtMilestones.find((entry) => entry.percent === bank.milestones.at(-1))
  return <section className="lotus-card bank-panel bank-stack">
    <div className="bank-row"><h2>Tiến độ trả nợ</h2><strong>{percent.toLocaleString('vi-VN')}%</strong></div>
    <progress aria-label="Tiến độ trả nợ" value={bank.paid} max={bank.initialDebt} />
    <div className="bank-row">
      <span>Đã trả <strong>{yen(bank.paid)}</strong></span>
      <span>Nợ ban đầu <strong>{yen(bank.initialDebt)}</strong></span>
    </div>
    <div className="bank-row">
      <strong className="bank-award"><Award size={19} /> {current.title}</strong>
      {bank.debt > 0 ? <span>Còn nợ <b>{yen(bank.debt)}</b></span> : <strong>Hoàn thành khoản nợ</strong>}
    </div>
    {expanded && <ol className="bank-milestones">
      {debtMilestones.map(({ percent, title }) => <li key={percent} data-earned={bank.milestones.includes(percent)}>
        <b>{percent}%</b>{title}{bank.milestones.includes(percent) && <Check size={16} aria-label="Đã đạt" />}
      </li>)}
    </ol>}
    <div className="bank-row">
      <button onClick={() => onOpen('history', 'debt')}>Lịch sử trả nợ</button>
      {(!expanded || !bank.debt) && <button className="bank-primary" onClick={() => onOpen(bank.debt ? 'debt' : 'family')}>
        {bank.debt ? 'Trả nợ ngay' : 'Gửi tiền về nhà'} <ArrowRight size={16} />
      </button>}
    </div>
  </section>
}

function FamilyHouse({ sent }) {
  const index = familyStage(sent)
  const current = stages[index]
  const next = stages[index + 1]
  return <section className="lotus-card bank-house">
    <img src={'/assets/bank/family-' + index + '.png'} alt={current.detail} />
    <div className="bank-panel bank-stack">
      <div className="bank-row"><h2>{current.title}</h2><strong>Đã gửi {yen(sent)}</strong></div>
      <p>{current.detail}</p>
      {next && <>
        <progress aria-label="Tiến độ đến mốc gia đình tiếp theo" max={next.amount} value={sent} />
        <p>Còn <b>{yen(next.amount - sent)}</b> để đạt mốc <b>{next.title}</b>.</p>
      </>}
    </div>
  </section>
}

function FamilyMessages({ messages }) {
  return <section className="bank-panel lotus-card bank-stack">
    <h2><Mail size={18} /> Tin nhắn từ gia đình</h2>
    {messages.slice().reverse().map((id) => <blockquote key={id}>{letters[id]}</blockquote>)}
  </section>
}

function JourneySummary({ farm, home, bank }) {
  const points = useGameStore((state) => japanesePoints(state.study))
  const roots = Object.values(farm.collection).reduce((sum, entry) => sum + entry.count, 0)
  return <>
    <FamilyHouse sent={bank.sent} />
    <dl className="bank-preview">
      <div><dt>Tổng thu nhập</dt><dd>{yen(bank.income)}</dd></div>
      <div><dt>Củ sen đã đào</dt><dd>{roots} củ</dd></div>
      <div><dt>Chữ đã thành thạo</dt><dd>{points}/92</dd></div>
      <div><dt>Phòng trọ</dt><dd>Cấp {home.level}</dd></div>
      <div><dt>Dụng cụ</dt><dd>{farm.owned.map((id) => tools[id].name).join(', ')}</dd></div>
    </dl>
  </>
}

function Receipt({ receipt, bank, farm, home, onClose, onFamily }) {
  const { paidOff, finished, titles, messages, amount, type } = receipt
  const title = finished ? 'Hành trình đổi đời' : paidOff ? 'Tự do tài chính' : 'Giao dịch thành công'
  return <BankDialog title={title} onClose={onClose}>
    {(finished || paidOff) && <strong className="bank-award"><Trophy size={24} /> {paidOff ? 'Hoàn thành khoản nợ' : 'Đã đạt thành tựu cuối hành trình'}</strong>}
    {paidOff && <p>{completionMessage}</p>}
    {amount && <strong>{type === 'debt' ? 'Đã trả nợ ' : 'Đã gửi về gia đình '}{yen(amount)}</strong>}
    {titles.length > 0 && <p>Chúc mừng bạn đã đạt {titles.join(' · ')}!</p>}
    {receipt.stressRelief > 0 && <strong>−{receipt.stressRelief} Stress từ các mốc vừa đạt</strong>}
    {messages.map((id) => <blockquote key={id}>{letters[id]}</blockquote>)}
    {finished && <p>Trong Nhật ký Osaka, mở “Ngã rẽ tương lai” để chọn về nước lập nghiệp hoặc ở lại phát triển nghề.</p>}
    {finished && <JourneySummary bank={bank} farm={farm} home={home} />}
    <button className="bank-primary" onClick={paidOff ? onFamily : onClose}>
      {finished ? 'Tiếp tục chơi tự do' : paidOff ? 'Đến mục Gia đình' : 'Hoàn tất'}
    </button>
  </BankDialog>
}

export default function BankPage() {
  const bank = useGameStore((state) => state.bank)
  const farm = useGameStore((state) => state.farm)
  const home = useGameStore((state) => state.home)
  const [tab, setTab] = useState('overview')
  const [filter, setFilter] = useState('all')
  const [receipt, setReceipt] = useState(null)
  const locked = bank.debt > 0

  function open(section, initialFilter = 'all') {
    setTab(section)
    setFilter(initialFilter)
    setReceipt(null)
  }

  return <div className="bank-page bank-stack">
    <h1>Ngân hàng</h1>
    <nav aria-label="Ngân hàng" className="bank-tabs">
      {tabs.map(([id, label, Icon]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => open(id)}>
        <Icon size={16} /> {label}
      </button>)}
    </nav>
    {tab === 'overview' && <>
      <section className="bank-hero">
        <span>Số dư hiện tại</span>
        <strong>{yen(farm.money)}</strong>
        <div>{locked ? 'Nợ còn lại ' + yen(bank.debt) : 'Đã gửi về nhà ' + yen(bank.sent)}</div>
      </section>
      <DebtProgress bank={bank} onOpen={open} />
      <div className="lotus-card bank-family-link">
        <img src={'/assets/bank/family-' + familyStage(bank.sent) + '.png'} alt="Nhà ở Việt Nam" />
        <div className="bank-stack">
          <h2>Gia đình ở Việt Nam</h2>
          <p>{locked ? lockedMessage : 'Đã mở khóa gửi tiền · ' + stages[familyStage(bank.sent)].title}</p>
          <button onClick={() => open('family')}>{locked ? <LockKeyhole size={15} /> : <House size={15} />} Đã gửi {yen(bank.sent)} <ArrowRight size={15} /></button>
        </div>
      </div>
      <BankStats bank={bank} farm={farm} home={home} />
    </>}
    {tab === 'debt' && <>
      <DebtProgress bank={bank} expanded onOpen={open} />
      {locked && <PaymentForm type="debt" bank={bank} balance={farm.money} onSuccess={setReceipt} />}
    </>}
    {tab === 'family' && <>
      {locked && <p className="bank-lock"><LockKeyhole size={19} />{lockedMessage}</p>}
      <FamilyHouse sent={bank.sent} />
      {locked ? <button className="bank-primary" onClick={() => open('debt')}>Đến mục Trả nợ</button> : <>
        <PaymentForm type="family" bank={bank} balance={farm.money} onSuccess={setReceipt} />
        <details className="lotus-card bank-panel">
          <summary>Các mốc phát triển gia đình</summary>
          <ol className="bank-milestones">{stages.map((stage) => <li key={stage.amount} data-earned={bank.sent >= stage.amount}>
            <b>{yen(stage.amount)}</b>{stage.title}{bank.sent >= stage.amount && <Check size={16} aria-label="Đã đạt" />}
          </li>)}</ol>
        </details>
      </>}
      <details className="lotus-card bank-panel">
        <summary>Ảnh và thư nhà · Sửa mái ngói</summary>
        <FamilyLetter sent={bank.sent}/>
      </details>
      <FamilyMessages messages={bank.messages} />
    </>}
    {tab === 'history' && <BankHistory key={filter} bank={bank} farm={farm} home={home} initialFilter={filter} />}
    {journeyComplete(bank) && <button onClick={() => setReceipt({ finished: true, titles: [], messages: [] })}><Trophy size={17} /> Xem lại Hành trình đổi đời</button>}
    {receipt && <Receipt receipt={receipt} bank={bank} farm={farm} home={home} onClose={() => setReceipt(null)} onFamily={() => open('family')} />}
  </div>
}
