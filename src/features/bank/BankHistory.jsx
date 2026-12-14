import { useState } from 'react'
import { tools, yen } from '../../../shared/features/job/lotusRules.js'
import { transactionTypes } from '../../../shared/features/bank/bankRules.js'

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'medium' })
const pageSize = 15

export function BankStats({ bank, farm, home }) {
  const toolValue = farm.owned.reduce((sum, id) => sum + tools[id].price, 0)
  const values = [
    ['Tổng thu nhập', bank.income], ['Tổng chi tiêu', bank.spending],
    ['Đã trả nợ', bank.paid], ['Nợ còn lại', bank.debt],
    ['Đã gửi về nhà', bank.sent], ['Số dư hiện tại', farm.money],
    ['Giá trị dụng cụ', toolValue], ['Giá trị nội thất', home.value],
  ]
  return <section className="bank-panel lotus-card bank-stack">
    <h2>Thống kê tài chính</h2>
    <dl className="bank-stats">
      {values.map(([name, amount]) => <div key={name}><dt>{name}</dt><dd>{yen(amount)}</dd></div>)}
    </dl>
    <p>Tổng chi gồm cả tiền trả nợ và tiền gửi gia đình.</p>
  </section>
}

export default function BankHistory({ bank, farm, home, initialFilter }) {
  const [filter, setFilter] = useState(initialFilter)
  const [page, setPage] = useState(0)
  const entries = filter === 'all' ? bank.transactions : bank.transactions.filter((entry) => entry.type === filter)
  const pages = Math.ceil(entries.length / pageSize)
  return <>
    <section className="bank-panel lotus-card bank-stack">
      <div className="bank-row"><h2>Lịch sử giao dịch</h2>
        <select value={filter} aria-label="Loại giao dịch" onChange={(event) => {
          setFilter(event.target.value)
          setPage(0)
        }}>
          <option value="all">Tất cả giao dịch</option>
          {Object.entries(transactionTypes).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </div>
      {entries.length ? <div className="bank-table">
        <table aria-label="Giao dịch theo thời gian">
          <thead><tr><th>Thời điểm</th><th>Loại</th><th>Nội dung</th><th>Số tiền</th><th>Số dư sau</th></tr></thead>
          <tbody>{entries.slice(page * pageSize, (page + 1) * pageSize).map((entry, index) =>
            <tr key={entry.time + '-' + index}>
              <td>{dateFormat.format(entry.time)}</td>
              <td>{transactionTypes[entry.type]}</td>
              <td>{entry.description}</td>
              <td className={entry.amount > 0 ? 'bank-credit' : 'bank-debit'}>{entry.amount > 0 ? '+' : '−'}{yen(Math.abs(entry.amount))}</td>
              <td>{yen(entry.balance)}</td>
            </tr>)}</tbody>
        </table>
      </div> : <p>Chưa có giao dịch trong mục này.</p>}
      {pages > 1 && <div className="bank-row">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>Trang trước</button>
        <span>{page + 1} / {pages}</span>
        <button disabled={page + 1 === pages} onClick={() => setPage(page + 1)}>Trang sau</button>
      </div>}
      {bank.previousSpending > 0 && <p>Tổng chi đã gồm {yen(bank.previousSpending)} từ bản lưu cũ. Lịch sử chi tiết bắt đầu khi Ngân hàng được thêm vào game.</p>}
    </section>
    <BankStats bank={bank} farm={farm} home={home} />
  </>
}
