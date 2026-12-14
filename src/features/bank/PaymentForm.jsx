import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, X } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore.js'
import { yen } from '../../../shared/features/job/lotusRules.js'
import { reserve } from '../../../shared/features/journey/rules.js'
import { bankConfig, paymentError } from '../../../shared/features/bank/bankRules.js'

export function BankDialog({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className="bank-dialog" onCancel={onClose} aria-labelledby="bank-dialog-title">
    <div className="bank-stack">
      <div className="bank-row">
        <h2 id="bank-dialog-title">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Đóng"><X size={17} /></button>
      </div>
      {children}
    </div>
  </dialog>
}

function Preview({ bank, balance, amount, type }) {
  const rent = useGameStore(reserve)
  const paying = type === 'debt'
  return <dl className="bank-preview">
    <div><dt>Số dư hiện tại</dt><dd>{yen(balance)}</dd></div>
    <div><dt>{paying ? 'Số tiền trả nợ' : 'Số tiền gửi'}</dt><dd>−{yen(amount)}</dd></div>
    <div><dt>Số dư sau giao dịch</dt><dd>{yen(balance - amount)}</dd></div>
    {!!rent && <div><dt>Sau tiền trọ</dt><dd>{yen(balance-amount-rent)}</dd></div>}
    {paying ? <div><dt>Nợ còn lại sau khi trả</dt><dd>{yen(bank.debt - amount)}</dd></div>
      : <div><dt>Tổng gửi sau giao dịch</dt><dd>{yen(bank.sent + amount)}</dd></div>}
  </dl>
}

export default function PaymentForm({ type, bank, balance, onSuccess }) {
  const confirm = useGameStore((state) => state.confirmPayment)
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(null)
  const [failure, setFailure] = useState('')
  const submitting = useRef(false)
  const paying = type === 'debt'
  const maximum = paying ? Math.min(balance, bank.debt) : balance
  const amount = /^\d+$/.test(input) ? Number(input) : NaN
  const error = paymentError(bank, balance, type, amount)
  const title = paying ? 'Trả nợ' : 'Gửi tiền về gia đình'

  function select(value) {
    setFailure('')
    setInput(String(value))
  }

  function review(event) {
    event.preventDefault()
    if (error || pending) return
    submitting.current = false
    setPending({ type, amount, balance, revision: bank.transactions.length })
  }

  async function submit() {
    if (submitting.current) return
    submitting.current = true
    const receipt = await confirm(pending)
    setPending(null)
    if (receipt.error) {
      setFailure(receipt.error)
      return
    }
    select('')
    onSuccess(receipt)
  }

  return <section className="bank-panel lotus-card">
    <form className="bank-stack" onSubmit={review}>
      <div className="bank-row"><h2>{title}</h2><span>Số dư <b>{yen(balance)}</b></span></div>
      <div className="bank-picks">
        {bankConfig.quickAmounts[type].map((value) =>
          <button key={value} type="button" disabled={value > maximum} aria-pressed={amount === value}
            onClick={() => select(value)}>{yen(value)}</button>)}
        {paying && <button type="button" disabled={!maximum} onClick={() => select(maximum)}>Trả tối đa</button>}
      </div>
      <label className="bank-input">Số tiền (¥)
        <input type="text" inputMode="numeric" autoComplete="off" value={input} placeholder="Nhập số yên"
          onChange={(event) => select(event.target.value)} aria-invalid={Boolean(input && error)} />
      </label>
      {!maximum && <p>Bạn cần kiếm thêm tiền để thực hiện giao dịch.</p>}
      {(failure || (input && error)) && <p role="alert">{failure || error}</p>}
      {!error && <Preview bank={bank} balance={balance} amount={amount} type={type} />}
      <button className="bank-primary" type="submit" disabled={Boolean(error)}>Kiểm tra giao dịch <ArrowRight size={16} /></button>
    </form>
    {pending && <BankDialog title={paying ? 'Xác nhận trả nợ' : 'Xác nhận gửi tiền'} onClose={() => setPending(null)}>
      <Preview bank={bank} {...pending} />
      {!paying && <p>Tiền đã gửi về gia đình không thể rút lại.</p>}
      <div className="bank-row">
        <button type="button" onClick={() => setPending(null)}>Hủy</button>
        <button type="button" className="bank-primary" onClick={submit}><Check size={16} /> Xác nhận</button>
      </div>
    </BankDialog>}
  </section>
}
