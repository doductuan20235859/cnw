# XKLĐ Simulator · Hành trình đổi đời

Game mô phỏng theo lượt về cuộc sống của một người lao động Việt Nam tại Osaka. Chiến dịch demo kéo dài 12 tuần và dùng dữ liệu hư cấu trong game.

## Chạy dự án

```sh
npm ci
npm run dev
npm run lint
npm run build
```

Vite mặc định phục vụ dự án tại `http://localhost:5173/`. Chọn **Bắt đầu hành trình**, điền tên nhân vật, chọn mục tiêu, xác nhận Nhật Bản rồi chọn nghề. Vào **Menu → Bản lưu** để mở hoặc xóa bản lưu sau khi xác nhận.

### Chạy API và MongoDB

Cài MongoDB Community Server và khởi động dịch vụ MongoDB. Cấu hình mặc định dùng `mongodb://127.0.0.1:27017/xkld_simulator`. Nếu cần đổi địa chỉ hoặc cổng API, sao chép `.env.example` thành `.env` rồi chỉnh giá trị. Chạy các lệnh sau trong hai terminal.

```sh
npm run server
```

```sh
npm run dev
```

Kiểm tra API tại `http://127.0.0.1:3001/api/health`. Vite chuyển tiếp `/api` đến cổng API. Trong game, vào **Menu → Đăng nhập** để đăng ký hoặc mở tài khoản. Mỗi tài khoản có một bản lưu. Phiên chơi khách vẫn dùng bản lưu cục bộ riêng và có thể tiếp tục sau khi đăng xuất.

## Kiến trúc

| Đường dẫn | Trách nhiệm |
| --- | --- |
| `src/App.jsx` | Khai báo route bằng React Router. Route nhóm `/game` dùng chung một layout. |
| `src/layouts/` | `SiteLayout` cho trang bên ngoài game. `GameLayout` giữ header, nhân vật, điều hướng và nhật ký khi nội dung `Outlet` thay đổi. |
| `src/pages/` | Trang chủ, menu, các bước thiết lập nhân vật, dashboard, hướng dẫn, hồ sơ, bản lưu, cài đặt, tổng kết và trang 404. |
| `src/features/` | Module công việc, tài chính, học tập, xã hội, cửa hàng, sinh hoạt và sự kiện. Module tài chính tải theo route và dùng Recharts. |
| `src/components/ui/` | Button, Card, Modal và StatBar. |
| `src/components/game/` | Thành phần dùng chung như nhân vật, thanh trạng thái, điều hướng, nhật ký và thẻ hành động. |
| `src/stores/gameStore.js` | Zustand giữ trạng thái game, hồ sơ và dữ liệu tạo nhân vật. Middleware lưu bản demo vào `localStorage` với khóa `xkld-simulator-demo`. |
| `src/engine/` | Hàm JavaScript xử lý kiểm tra hành động, chỉ số, giao dịch, sự kiện và tiến trình tuần. Có thể chạy các hàm này độc lập với React. |
| `src/data/` | Cấu hình chiến dịch, mục tiêu, nghề, quốc gia, nhân vật, hành động, sự kiện và địa điểm. |
| `src/services/api.js` | Client Axios cho đăng ký, đăng nhập, bản lưu và hành động trong game. |
| `server/` | API Express, xác thực phiên, mô hình Mongoose và xử lý bản lưu. |
| `src/styles/` | CSS toàn cục, màu sắc dùng chung và bố cục thích ứng. |
| `src/utils/` | Định dạng số tiền JPY. |
| `public/assets/` | Bản sao các ảnh đang dùng. Bộ tài nguyên gốc nằm trong `library/`. |

## Cách phát triển module

1. Mở rộng module hiện có hoặc thêm thư mục `src/features/<ten-module>/` và khai báo route con trong `App.jsx`. Nếu module cần nút điều hướng, thêm cấu hình trong `data/locations.js`.
2. Đọc dữ liệu chung bằng selector, ví dụ `useGameStore((state) => state.game.finance)`. Giữ dữ liệu tạm của biểu mẫu trong component.
3. Định nghĩa hành động theo ID trong `data/actions.js`. Đọc lý do vô hiệu hóa qua `actionError(game, id)` và gọi `executeAction(id)` qua store khi người chơi xác nhận. Sửa tiền, AP, chỉ số hoặc thời gian trong engine để mọi module áp dụng cùng luật.
4. Dùng component và biến CSS chung. Khi thêm ảnh, đưa tệp đã chọn vào `public/assets/` rồi tham chiếu bằng URL `/assets/...`.
5. Kiểm tra route, chuyển đổi module, trường hợp thiếu tài nguyên, tải lại trang và `npm run build`.

## Phạm vi bản hiện tại

- Một chiến dịch 12 tuần tại Osaka, ba nghề và ba mục tiêu cá nhân.
- Sáu thẻ địa điểm, bảy màn hình nghiệp vụ, hai vật phẩm và 15 sự kiện mẫu. Bốn sự kiện cốt truyện xuất hiện ở các tuần 2, 5, 8 và 11.
- Chế độ khách có hồ sơ và một bản lưu trong trình duyệt. Tài khoản đăng nhập dùng một bản lưu trong MongoDB.
- Các hạng mục tiếp theo gồm hiệu chỉnh cân bằng, nhiều bản lưu theo tài khoản, thành tựu, thăng tiến nghề và chiến dịch 156 tuần.

## API bản lưu

| Endpoint | Công dụng |
| --- | --- |
| `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout` | Tạo tài khoản, đăng nhập và đăng xuất. |
| `GET /api/auth/session` | Lấy tài khoản của phiên hiện tại. |
| `GET /api/save`, `PUT /api/save`, `DELETE /api/save` | Đọc, tạo hoặc thay thế, và xóa bản lưu của tài khoản. |
| `POST /api/save/command` | Thực hiện hành động, tổng kết tuần hoặc xử lý sự kiện. |

Server dùng lại `src/engine/` để tính kết quả. Các thao tác thay đổi bản lưu gửi cả `saveId` và `revision`. Nếu yêu cầu đã cũ, API trả `409` và giao diện tải lại trạng thái mới nhất. Các collection gồm `users`, `sessions` và `gamesaves`.

## Tài nguyên

Cảnh phố dùng bản xem trước từ bộ *Japanese City Free* của GuttyKreum. Ảnh chân dung lấy từ `library/32x32 CHARACTER PORTRAITS/` và vật phẩm từ bộ `Ghostpixxells_pixelfood`. Kiểm tra điều khoản của từng bộ trước khi phân phối game công khai.

