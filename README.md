# XKLĐ Simulator · Hành trình đổi đời

Game mô phỏng cuộc sống tại Nhật Bản với 5 nghề, 8 tuyến du lịch, học Kana, quản lý phòng trọ và ngân hàng. Chế độ Thử thách có hạn trả nợ ở tuần 50. Xem [luật chơi](mota.md).

## Chạy fullstack

Dùng Node.js 24 và chạy `npm ci` tại thư mục gốc. Mở hai terminal.

1. **Backend** – Chạy `npm run server:local` để khởi động MongoDB cục bộ cùng Express. Lần đầu cần mạng và dung lượng để tải MongoDB. Dữ liệu WiredTiger nằm trong `.mongo-local/` và được giữ khi khởi động lại. Chế độ này bỏ qua `MONGODB_URI`.
2. **Frontend** – Chạy `npm run dev`, mở [trang chủ](http://localhost:5173/) và chọn **Đăng nhập · Lưu online → Đăng ký**. Mật khẩu tối thiểu 12 ký tự. Tạo nhân vật, chơi một ca rồi tải lại trang để kiểm tra bản lưu.

Nếu đã có MongoDB Community hoặc Atlas, thay bước 1 bằng `npm run server`. Sao chép `.env.example` thành `.env` và đặt `MONGODB_URI` cho môi trường riêng. Mặc định là `mongodb://127.0.0.1:27017/xkld_simulator`. Không commit thông tin đăng nhập. Cổng Express mặc định là 3001, cấu hình bằng `API_PORT`. Vite chuyển tiếp `/api` khi chạy dev hoặc preview. Khi triển khai production cần chuyển tiếp cùng đường dẫn qua HTTPS và đặt `NODE_ENV=production`.

## Phân chia mã nguồn

| Thành phần | Trách nhiệm |
| --- | --- |
| `src/` | React, Vite, giao diện, hoạt cảnh và điều hướng. Điểm vào hiện tại là `main.jsx` → `pages/LotusPreview.jsx`. |
| `src/services/api.js`, `src/stores/journeyClient.js` | Gọi API bằng Axios, xếp hàng lệnh và cập nhật Zustand theo dữ liệu máy chủ trả về. |
| `server/` | Express, xác thực cookie, kiểm tra quyền sở hữu và phiên bản, ghi MongoDB qua Mongoose. |
| `shared/lotus.js`, `shared/features/` | Luật game thuần JavaScript dùng trên máy chủ và khi chơi khách. `shared/engine/` và `shared/data/` chứa engine và cấu hình chiến dịch cũ. |

## Dữ liệu và API

Tài khoản có nhiều hành trình. Mỗi document trong `journeys` lưu `userId`, `player`, `revision`, thời điểm cập nhật và trạng thái game gồm tuần, ca đang làm, tiền, HP, Stress, tiến độ học, phòng ở, giao dịch ngân hàng, chuyến đi, kỷ lục và kết cục. Trang chủ cho phép đổi ô. Đăng nhập lại mở ô cập nhật gần nhất. Tài khoản và phiên nằm trong `users` và `sessions`. API cũ `/api/save` dùng collection `gamesaves` độc lập.

Chế độ khách vẫn lưu trong trình duyệt, kể cả bản lưu có từ trước. Đăng nhập không tự tải dữ liệu khách lên tài khoản. Đăng xuất khôi phục bản khách. Nếu kết nối bị gián đoạn lúc chơi online, tải lại để lấy trạng thái đã ghi thành công.

| Endpoint | Chức năng |
| --- | --- |
| `GET /api/health` | Kiểm tra kết nối MongoDB |
| `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/session` | Đăng ký, đăng nhập, đăng xuất và lấy phiên |
| `GET /api/journeys`, `GET /api/journeys/:id` | Danh sách ô và chi tiết một ô của tài khoản hiện tại |
| `POST /api/journeys` | Tạo hành trình với `player` và `challenge` |
| `PUT /api/journeys/:id/player`, `POST /api/journeys/:id/select` | Sửa nhân vật hoặc chuyển ô, cần `revision` |
| `POST /api/journeys/:id/commands` | Gửi `command`, `args` và `revision`, nhận bản lưu sau hành động và kết quả |

Ví dụ, khi đào với lực 50 ngay đầu hành trình, frontend gửi JSON sau kèm cookie phiên và header `X-XKLD-Client: web`.

```json
{"revision":1,"command":"digLotus","args":[50,20,false,false,0]}
```

Máy chủ chọn loại củ, tính tiền công, HP, Stress và cập nhật lịch sử trong cùng lần ghi. Nếu hai tab dùng cùng phiên bản, chỉ một yêu cầu được ghi, yêu cầu còn lại nhận HTTP 409. Các trò du lịch và nhận dạng chữ viết chạy trên trình duyệt. Máy chủ kiểm tra dữ liệu kết quả và áp dụng phần thưởng, chưa xác minh lại từng thao tác trong minigame.

## Kiểm thử

- `npm test` chạy kiểm thử luật chơi, bản lưu khách và hoạt cảnh.
- `npm run test:api` khởi động MongoDB tạm riêng và kiểm tra tài khoản, phân quyền, ghi đồng thời, nhiều ô lưu, đăng nhập lại và kết nối từ Zustand qua Axios. Lần đầu cần tải MongoDB nếu chưa có trong cache.
- `npm run lint` và `npm run build` kiểm tra mã và tạo bản frontend trong `dist/`.

## Deploy

`docker build -t xkldsim .` tạo một image chứa cả giao diện và API. Khi `NODE_ENV=production`, Express phục vụ `dist/` cùng địa chỉ với `/api`.

- Dùng MongoDB 7.0. Theo ghi chú phát hành của MongoDB, bản 8 có thể sập trên nhân Linux 6.19–7.0.13.
- Đặt `MONGODB_URI`. Server thoát nếu chưa nối được MongoDB, nên container cần chính sách tự khởi động lại.
- Đặt container sau đúng một proxy HTTPS và không mở cổng 3001 ra ngoài. Server tin IP do proxy đó gửi để giới hạn đăng nhập, và cookie đăng nhập chỉ hoạt động qua HTTPS.

## Tài nguyên

Cảnh phố dùng bản xem trước từ bộ *Japanese City Free* của GuttyKreum. Ảnh chân dung lấy từ `library/32x32 CHARACTER PORTRAITS/` và vật phẩm từ bộ `Ghostpixxells_pixelfood`. Kiểm tra điều khoản của từng bộ trước khi phân phối game công khai.

