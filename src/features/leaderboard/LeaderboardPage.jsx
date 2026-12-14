import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, RefreshCw, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { yen } from '../../../shared/features/job/lotusRules.js'
import { apiError, getLeaderboard } from '../../services/api.js'
import { useGameStore } from '../../stores/gameStore.js'
import './leaderboard.css'

const PAGE_LIMIT = 20

function rankLabel(rank) {
  if (rank === 1) return 'Hạng nhất'
  if (rank === 2) return 'Hạng nhì'
  if (rank === 3) return 'Hạng ba'
  return null
}

function rankClass(rank) {
  if (rank === 1) return 'lb-rank--gold'
  if (rank === 2) return 'lb-rank--silver'
  if (rank === 3) return 'lb-rank--bronze'
  return ''
}

export default function LeaderboardPage({ standalone = false }) {
  const cloudUser = useGameStore((s) => s.cloudUser)
  const [page, setPage] = useState(1)
  const [reloadTick, setReloadTick] = useState(0)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState({})

  useEffect(() => {
    let cancelled = false
    getLeaderboard(page, PAGE_LIMIT)
      .then((result) => {
        if (cancelled) return
        setData(result)
        setError('')
        setLoading(false)
      })
      .catch((err) => {
        if (cancelled) return
        setError(apiError(err))
        setLoading(false)
      })
    return () => { cancelled = true }
  }, [page, reloadTick])

  function reload(nextPage = page) {
    setLoading(true)
    setError('')
    if (nextPage !== page) setPage(nextPage)
    else setReloadTick((n) => n + 1)
  }

  function toggleRow(key) {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const total = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT))
  const items = data?.items ?? []
  const me = data?.me ?? null

  return (
    <section className={`lb-page ${standalone ? 'lb-page--standalone' : ''}`} aria-label="Bảng xếp hạng toàn máy chủ">
      <header className="lb-header">
        <div>
          <h1 className="lb-title"><Trophy size={26} aria-hidden="true" /> Bảng xếp hạng</h1>
          <p className="lb-subtitle">Kỷ lục cao nhất của từng tài khoản ở chế độ <strong>Thử thách</strong> trên toàn máy chủ.</p>
        </div>
        <div className="lb-actions">
          <button type="button" className="lotus-button lotus-start lb-refresh" onClick={() => reload(page)} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'lb-spin' : ''} /> Làm mới
          </button>
          {standalone && <Link className="lotus-edit" to="/">Về trang chủ</Link>}
        </div>
      </header>

      {me ? (
        <article className="lotus-card lb-me-card" aria-label="Thứ hạng của bạn">
          <div className="lb-me-top">
            <div className="lb-me-identity">
              <span className={`lb-rank-badge ${rankClass(me.rank)}`}>#{me.rank}</span>
              <div>
                <div className="lb-name-row">
                  <strong>{me.name}</strong>
                  <span className="lb-pill lb-pill--me">Bạn</span>
                  {rankLabel(me.rank) && <span className={`lb-pill ${rankClass(me.rank)}`}>{rankLabel(me.rank)}</span>}
                </div>
                <small>Kỷ lục cao nhất trong mọi hành trình Thử thách của bạn</small>
              </div>
            </div>
            <div className="lb-me-score">
              <span>Tổng điểm</span>
              <strong>{me.score.toLocaleString('vi-VN')}</strong>
            </div>
          </div>
          <dl className="lb-me-metrics">
            <div><dt>Tiền lúc lập kỷ lục</dt><dd>{yen(me.money)}</dd></div>
            <div><dt>Số ngày</dt><dd>{me.days} ngày</dd></div>
            <div><dt>Nợ gốc đã trả</dt><dd>{yen(me.paid)}</dd></div>
            <div><dt>Sức khỏe</dt><dd>{me.health}/100 HP</dd></div>
            <div><dt>Stress</dt><dd>{me.stress}/100</dd></div>
          </dl>
        </article>
      ) : !loading && !error && (
        <div className="lotus-tip lb-guest-tip">
          <p>
            {cloudUser
              ? 'Tài khoản của bạn chưa có kỷ lục trên bảng. Hãy tạo hoặc mở một hành trình Thử thách và chơi ít nhất 1 lượt để ghi danh.'
              : 'Bạn đang xem ở chế độ khách. Hãy đăng nhập và chơi chế độ Thử thách ít nhất 1 lượt để lưu kỷ lục lên bảng xếp hạng.'}
          </p>
          {!cloudUser && <Link to="/account">Đăng nhập</Link>}
        </div>
      )}

      {loading && (
        <div className="lotus-card lb-state" role="status">
          Đang tải bảng xếp hạng…
        </div>
      )}

      {!loading && error && (
        <div className="lotus-card lb-state lb-state--error" role="alert">
          <p>{error}</p>
          <button type="button" className="lotus-button lotus-start" onClick={() => reload(page)}>Thử lại</button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="lotus-card lb-state">
          <p>Chưa có kỷ lục nào trên máy chủ. Hãy là người đầu tiên chơi chế độ Thử thách!</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          {/* Desktop / Tablet table (>= 720px) */}
          <div className="lotus-card lb-table-wrap">
            <table className="lb-table">
              <thead>
                <tr>
                  <th>Hạng</th>
                  <th>Tài khoản</th>
                  <th className="lb-num">Tổng điểm</th>
                  <th className="lb-num">Tiền lúc lập kỷ lục</th>
                  <th className="lb-num">Số ngày</th>
                  <th className="lb-num">Nợ đã trả</th>
                  <th className="lb-num">HP</th>
                  <th className="lb-num">Stress</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => {
                  const topLabel = rankLabel(row.rank)
                  return (
                    <tr key={`${row.rank}-${row.name}`} className={`${row.isMe ? 'lb-row--me' : ''} ${row.rank <= 3 ? 'lb-row--top' : ''}`}>
                      <td>
                        <div className="lb-rank-cell">
                          <span className={`lb-rank-badge ${rankClass(row.rank)}`}>#{row.rank}</span>
                          {topLabel && <span className={`lb-pill ${rankClass(row.rank)}`}>{topLabel}</span>}
                        </div>
                      </td>
                      <td>
                        <div className="lb-name-cell">
                          <span className="lb-player-name">{row.name}</span>
                          {row.isMe && <span className="lb-pill lb-pill--me">Bạn</span>}
                        </div>
                      </td>
                      <td className="lb-num lb-score-cell">{row.score.toLocaleString('vi-VN')}</td>
                      <td className="lb-num">{yen(row.money)}</td>
                      <td className="lb-num">{row.days} ngày</td>
                      <td className="lb-num">{yen(row.paid)}</td>
                      <td className="lb-num">{row.health}</td>
                      <td className="lb-num">{row.stress}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile compact cards (< 720px, tested at 360px) */}
          <ul className="lb-cards" aria-label="Danh sách xếp hạng">
            {items.map((row) => {
              const key = `${page}-${row.rank}`
              const isOpen = !!expanded[key]
              const topLabel = rankLabel(row.rank)
              return (
                <li key={key} className={`lotus-card lb-card ${row.isMe ? 'lb-row--me' : ''}`}>
                  <div className="lb-card-head">
                    <div className="lb-card-left">
                      <span className={`lb-rank-badge ${rankClass(row.rank)}`}>#{row.rank}</span>
                      <div className="lb-card-name-wrap">
                        <strong className="lb-player-name">{row.name}</strong>
                        <div className="lb-card-badges">
                          {topLabel && <span className={`lb-pill ${rankClass(row.rank)}`}>{topLabel}</span>}
                          {row.isMe && <span className="lb-pill lb-pill--me">Bạn</span>}
                        </div>
                      </div>
                    </div>
                    <div className="lb-card-right">
                      <strong className="lb-score-cell">{row.score.toLocaleString('vi-VN')}</strong>
                      <small>điểm</small>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="lb-detail-toggle"
                    aria-expanded={isOpen}
                    onClick={() => toggleRow(key)}
                  >
                    {isOpen ? <><ChevronUp size={15} /> Thu gọn</> : <><ChevronDown size={15} /> Chi tiết</>}
                  </button>
                  {isOpen && (
                    <dl className="lb-card-details">
                      <div><dt>Tiền lúc lập kỷ lục</dt><dd>{yen(row.money)}</dd></div>
                      <div><dt>Số ngày đã qua</dt><dd>{row.days} ngày</dd></div>
                      <div><dt>Nợ gốc đã trả</dt><dd>{yen(row.paid)}</dd></div>
                      <div><dt>Sức khỏe</dt><dd>{row.health}/100 HP</dd></div>
                      <div><dt>Stress</dt><dd>{row.stress}/100</dd></div>
                    </dl>
                  )}
                </li>
              )
            })}
          </ul>

          <nav className="lb-pagination" aria-label="Phân trang bảng xếp hạng">
            <button
              type="button"
              className="lb-page-btn"
              disabled={page <= 1 || loading}
              onClick={() => reload(Math.max(1, page - 1))}
            >
              <ChevronLeft size={16} /> Trang trước
            </button>
            <span className="lb-page-info">Trang {page} / {totalPages} · {total.toLocaleString('vi-VN')} tài khoản</span>
            <button
              type="button"
              className="lb-page-btn"
              disabled={page >= totalPages || loading}
              onClick={() => reload(Math.min(totalPages, page + 1))}
            >
              Trang sau <ChevronRight size={16} />
            </button>
          </nav>
        </>
      )}

      <details className="lotus-card lb-formula">
        <summary>Cách tính điểm xếp hạng</summary>
        <div className="lb-formula-body">
          <p>
            Chỉ ghi điểm cho tài khoản đã đăng nhập chơi <strong>Thử thách</strong> và đã dùng ít nhất 1 lượt.
            Mỗi tài khoản chỉ giữ 1 kỷ lục cao nhất trong tất cả hành trình. Khi bằng điểm, ưu tiên người đạt trước.
          </p>
          <ul>
            <li><strong>Tiền lúc lập kỷ lục</strong>: 1 điểm mỗi 100 ¥ trọn vẹn (là số dư tại thời điểm lập kỷ lục, không thay đổi nếu sau đó bạn tiêu tiền).</li>
            <li><strong>Số ngày đã qua</strong>: 10 điểm mỗi ngày, quy đổi từ tuần và lượt còn lại theo công thức <code>(tuần − 1) × 7 + floor((20 − lượt còn lại) × 7 / 20)</code>.</li>
            <li><strong>Nợ gốc đã trả</strong>: 1 điểm mỗi 100 ¥ trọn vẹn (trả nợ không làm giảm tổng điểm).</li>
            <li><strong>Sức khỏe</strong>: 1 điểm mỗi HP (tối đa 100).</li>
            <li><strong>Tinh thần</strong>: <code>100 − Stress</code> điểm (Stress càng thấp điểm càng cao).</li>
          </ul>
        </div>
      </details>
    </section>
  )
}
