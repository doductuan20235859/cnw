# Bộ công cụ Demo & Đo tải Bảng xếp hạng (Mục 16.3)

## 1. Khởi tạo 1.000 tài khoản giả lập (mỗi tài khoản 2–4 hành trình)

```powershell
$env:MONGODB_URI="mongodb://127.0.0.1:27017/xkld_leaderboard_bench"
node scripts/leaderboard-demo/seed-1000.mjs
```

Lệnh trên cũng in kế hoạch truy vấn (`explain`) cho pipeline `$setWindowFields` + `$documentNumber` cùng chỉ mục `{ userId: 1, 'best.score': -1, 'best.achievedAt': 1 }`.

## 2. Backfill dữ liệu cũ (chạy một lần trên DB thật nếu có bản lưu cũ)

```powershell
node server/backfill-leaderboard.mjs
```

## 3. Đo chịu tải bằng k6 (1 tiến trình Express)

Khởi động 1 tiến trình Express:

```powershell
$env:PORT="3001"
$env:MONGODB_URI="mongodb://127.0.0.1:27017/xkld_leaderboard_bench"
npm run server
```

Chạy k6 ở 3 mức tải (10, 50, 100 VU × 60 giây):

```powershell
k6 run -e BASE_URL=http://127.0.0.1:3001 -e VUS=10 -e DURATION=60s scripts/leaderboard-demo/k6-leaderboard.js
k6 run -e BASE_URL=http://127.0.0.1:3001 -e VUS=50 -e DURATION=60s scripts/leaderboard-demo/k6-leaderboard.js
k6 run -e BASE_URL=http://127.0.0.1:3001 -e VUS=100 -e DURATION=60s scripts/leaderboard-demo/k6-leaderboard.js
```

## 4. Cân bằng tải 2 tiến trình Express sau Nginx round-robin

Mở 2 terminal chạy Express trên cổng `3001` và `3002` dùng chung `MONGODB_URI`, nạp `nginx-roundrobin.conf` (cổng `8080`), rồi chạy lại 3 lệnh k6 với `BASE_URL=http://127.0.0.1:8080`.
