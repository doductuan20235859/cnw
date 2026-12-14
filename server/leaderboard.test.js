import test from 'node:test'
import assert from 'node:assert/strict'
import { computeDays, nextBest, parsePagination, scoreJourney } from './leaderboard.js'

const sample = (overrides = {}) => ({
  run: { challenge: true, week: 3, left: 10, ...overrides.run },
  farm: { money: 25000, health: 80, ...overrides.farm },
  bank: { paid: 40000, ...overrides.bank },
  stress: overrides.stress ?? 30,
})

test('computeDays · mốc chuyển tuần và giá trị biên', () => {
  assert.equal(computeDays(1, 20), 0)
  assert.equal(computeDays(1, 19), 0)
  assert.equal(computeDays(1, 17), 1)
  assert.equal(computeDays(1, 0), 7)
  assert.equal(computeDays(2, 20), 7)
  assert.equal(computeDays(3, 10), 17)
  assert.equal(computeDays(0, 20), null)
  assert.equal(computeDays(NaN, 10), null)
  assert.equal(computeDays(2, -5), 14)
  assert.equal(computeDays(2, 99), 7)
})

test('scoreJourney · ví dụ 970 điểm và trả thêm nợ giữ nguyên tổng điểm', () => {
  const result = scoreJourney(sample())
  assert.deepEqual(result, {
    score: 970,
    money: 25000,
    days: 17,
    paid: 40000,
    health: 80,
    stress: 30,
  })

  // Trả thêm 1.000 ¥ chuyển 10 điểm từ tiền mặt sang nợ gốc đã trả.
  const afterPay = scoreJourney(sample({ farm: { money: 24000 }, bank: { paid: 41000 } }))
  assert.equal(afterPay.score, 970)
  assert.equal(afterPay.money, 24000)
  assert.equal(afterPay.paid, 41000)
})

test('scoreJourney · chỉ tính Thử thách đã dùng ít nhất 1 lượt và xử lý dữ liệu thiếu/ngoài phạm vi', () => {
  assert.equal(scoreJourney(sample({ run: { challenge: false } })), null)
  assert.equal(scoreJourney(sample({ run: { week: 1, left: 20 } })), null)
  assert.notEqual(scoreJourney(sample({ run: { week: 1, left: 19 } })), null)
  assert.notEqual(scoreJourney(sample({ run: { week: 2, left: 20 } })), null)
  assert.equal(scoreJourney(null), null)
  assert.equal(scoreJourney({}), null)
  assert.equal(scoreJourney(sample({ farm: { money: undefined } })), null)
  assert.equal(scoreJourney(sample({ run: { week: 0, left: 10 } })), null)

  // Số âm và vượt biên được kẹp an toàn.
  const clamped = scoreJourney(sample({
    run: { week: 1, left: 0 },
    farm: { money: -500, health: 150 },
    bank: { paid: -100 },
    stress: -20,
  }))
  assert.deepEqual(clamped, {
    score: 0 + 70 + 0 + 100 + 100,
    money: 0,
    days: 7,
    paid: 0,
    health: 100,
    stress: 0,
  })

  // Vẫn tính khi hoàn tất Thử thách (challenge chuyển false sau gửi 2.000.000 ¥).
  const won = scoreJourney(sample({ run: { challenge: false, week: 10, left: 5 } }), { wasChallenge: true })
  assert.ok(won && won.score > 0)
})

test('nextBest · chỉ ghi đè khi điểm cao hơn, giữ nguyên mốc thời gian khi hòa hoặc thấp hơn', () => {
  const t1 = new Date('2026-12-14T01:00:00Z')
  const t2 = new Date('2026-12-14T02:00:00Z')
  const t3 = new Date('2026-12-14T03:00:00Z')

  const first = nextBest(null, sample(), t1)
  assert.equal(first.score, 970)
  assert.equal(first.achievedAt, t1)

  const tied = nextBest(first, sample(), t2)
  assert.equal(tied, first)
  assert.equal(tied.achievedAt, t1)

  const lower = nextBest(first, sample({ farm: { money: 1000 } }), t2)
  assert.equal(lower, first)

  const higher = nextBest(first, sample({ farm: { money: 30000 } }), t3)
  assert.equal(higher.score, 1020)
  assert.equal(higher.achievedAt, t3)
})

test('parsePagination · kiểm tra page và limit', () => {
  assert.deepEqual(parsePagination({}), { page: 1, limit: 20 })
  assert.deepEqual(parsePagination({ page: '2', limit: '50' }), { page: 2, limit: 50 })
  assert.equal(parsePagination({ page: '0' }), null)
  assert.equal(parsePagination({ page: '-1' }), null)
  assert.equal(parsePagination({ page: '1.5' }), null)
  assert.equal(parsePagination({ page: 'abc' }), null)
  assert.equal(parsePagination({ limit: '0' }), null)
  assert.equal(parsePagination({ limit: '51' }), null)
})
