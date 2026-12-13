import { Landmark } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ModuleHeading from '../../components/game/ModuleHeading.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import { useGameStore } from '../../stores/gameStore.js'
import { signedYen, yen } from '../../utils/format.js'

export default function FinancePage() {
  const { finance, transactions, history, week, phase } = useGameStore((state) => state.game)
  const payDebt = useGameStore((state) => state.payDebt)
  const busy = useGameStore((state) => state.busy)
  const payable = Math.min(finance.money, finance.debt)
  const thisWeek = transactions.filter((transaction) => transaction.week === week)
  const income = thisWeek.reduce((sum, entry) => sum + Math.max(0, entry.amount), 0)
  const spending = thisWeek.reduce((sum, entry) => sum - Math.min(0, entry.amount), 0)

  async function pay(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (await payDebt(Number(new FormData(form).get('amount')))) form.reset()
  }

  return (
    <div className="module-page">
      <ModuleHeading icon={Landmark} title="Tài chính" description="Quản lý tài khoản bằng Yên Nhật." />
      <Card><dl className="result-grid">
        <div><dt>Tiền mặt</dt><dd>{yen(finance.money)}</dd></div>
        <div><dt>Nợ còn lại</dt><dd>{yen(finance.debt)}</dd></div>
        <div><dt>Thu tuần này</dt><dd>{yen(income)}</dd></div>
        <div><dt>Chi tuần này</dt><dd>{yen(spending)}</dd></div>
      </dl></Card>
      <Card><h2>Trả nợ</h2>
        <p>Có thể trả tối đa {yen(payable)}.</p>
        <form className="inline-form" onSubmit={pay}>
          <label>Số tiền (¥)<input type="number" name="amount" min="1" max={payable} step="1" required disabled={!payable || phase !== 'PLAYING'} /></label>
          <Button type="submit" disabled={busy || !payable || phase !== 'PLAYING'}>Trả nợ</Button>
        </form>
      </Card>
      <Card><h2>Số dư và nợ qua các tuần</h2>
        {history.length ? (
          <div className="finance-chart">
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={history} accessibilityLayer margin={{ left: 8, right: 12, top: 16 }}>
                <CartesianGrid vertical={false} stroke="var(--color-border)" />
                <XAxis dataKey="week" tickFormatter={(value) => 'T' + value} stroke="var(--color-text-secondary)" />
                <YAxis tickFormatter={(value) => Math.round(value / 1000) + 'k'} stroke="var(--color-text-secondary)" />
                <Tooltip labelFormatter={(value) => 'Tuần ' + value} formatter={yen} contentStyle={{ background: 'var(--color-panel)', border: '1px solid var(--color-border)' }} />
                <Line name="Tiền mặt" type="monotone" dataKey="money" stroke="var(--color-success)" strokeWidth={2} />
                <Line name="Nợ" type="monotone" dataKey="debt" stroke="var(--color-primary)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
            <div className="chart-legend"><span>Tiền mặt</span><span>Nợ</span></div>
          </div>
        ) : <p>Số liệu xuất hiện sau khi bạn tổng kết tuần đầu tiên.</p>}
      </Card>
      <Card><h2>Lịch sử giao dịch</h2>
        {transactions.length ? <div className="table-wrap"><table><thead><tr><th>Tuần</th><th>Giao dịch</th><th>Số tiền</th></tr></thead><tbody>
          {transactions.map((entry, index) => <tr key={index}><td>{entry.week}</td><td>{entry.title}</td><td className={entry.amount > 0 ? 'positive' : ''}>{signedYen(entry.amount)}</td></tr>)}
        </tbody></table></div> : <p>Chưa có giao dịch.</p>}
      </Card>
    </div>
  )
}
