import http from 'k6/http'
import { check, sleep } from 'k6'

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:3001'
const VUS = Number(__ENV.VUS || 10)
const DURATION = __ENV.DURATION || '60s'

export const options = {
  vus: VUS,
  duration: DURATION,
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
}

export default function () {
  const page = 1 + (__ITER % 5)
  const res = http.get(`${BASE_URL}/api/leaderboard?page=${page}&limit=20`)
  check(res, {
    'status is 200': (r) => r.status === 200,
    'has items array': (r) => Array.isArray(r.json('items')),
  })
  sleep(0.1)
}
