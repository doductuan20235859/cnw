# Nhật ký Osaka · Lịch, thời tiết và hai hướng đi

## Lịch của nhân vật

Một tuần giữ nguyên 20 lượt. Từ thứ Hai đến thứ Bảy, ba lượt lần lượt rơi vào 7 giờ, 13 giờ và 19 giờ. Chủ nhật có hai lượt vào 8 giờ và 18 giờ. Hành động tốn hai lượt có thể đi qua hai buổi. Thời gian chỉ tiến khi trò chơi trừ lượt. Thời gian chờ gọi điện hoặc nghỉ ngơi vẫn dùng đồng hồ riêng như trước.

Mốc bắt đầu là thứ Hai 06/04/2026, được chọn để mở đầu vào mùa xuân. Mỗi ô cũ giữ số tuần và lượt còn lại. Số ngày đã qua trong tuần bằng phần nguyên của số lượt đã dùng nhân 7 rồi chia 20. Khi hiện bảng chốt tuần, lịch vẫn ở tối Chủ nhật. Lịch đổi sang thứ Hai khi người chơi xác nhận sang tuần. Mốc trả nợ tuần 50 và cách tính điểm xếp hạng được giữ nguyên.

## Cơ sở mô phỏng

Dữ liệu đầu vào là [chuẩn khí hậu Osaka giai đoạn 1991–2020 của Cơ quan Khí tượng Nhật Bản](https://www.data.jma.go.jp/stats/data/en/normal/normal.html), gồm nhiệt độ thấp nhất và cao nhất trung bình ngày theo tháng, cùng tổng lượng mưa trung bình tháng. Ví dụ, mức cao trung bình tháng 1 là 9,7°C, tháng 8 là 33,7°C. Lượng mưa trung bình tháng 6 là 185,1 mm.

Game nội suy giữa các tháng, thêm dao động theo ngày, dùng lượng mưa làm trọng số và cho phép tuyết nhẹ khi nhiệt độ thấp. Xác suất mưa, quyết định có tuyết và khoảng nhiệt cho từng trang phục là quy ước thiết kế. Dự báo 7 ngày chỉ dành cho trò chơi. Mọi ô có cùng ngày sẽ có cùng dự báo. Tải lại hay đổi múi giờ máy không đổi thời tiết. Trình duyệt không cần gọi dịch vụ thời tiết.

### Kết quả chạy thử 365 ngày kể từ ngày bắt đầu

| Mùa | Tháng | Số ngày | Thấp nhất đến cao nhất | Ngày mưa | Ngày tuyết |
|---|---|---:|---:|---:|---:|
| Xuân | 3–5 | 92 | 1 đến 31°C | 24 | 1 |
| Hạ | 6–8 | 92 | 16 đến 37°C | 30 | 0 |
| Thu | 9–11 | 91 | 6 đến 35°C | 35 | 0 |
| Đông | 12, 1, 2 | 90 | −2 đến 16°C | 17 | 5 |

Bảng trên mô tả năm đầu của game. Để điều chỉnh số ngày mưa sát thực tế hơn trong phiên bản sau, cần đối chiếu thêm số ngày có mưa quan trắc theo tháng. Tổng lượng mưa chưa thể hiện tần suất mưa.

## Cách kiểm thử

1. Mở lịch trên đầu bản đồ, xem hôm nay và ngày mai. Qua ba lượt từ đầu tuần 1, kiểm tra mưa ngày 07/04. Mở lịch tháng và thử chuyển từ tháng 12 sang tháng 1.
2. Vào Tiệm thời trang ở Phố mua sắm. Thử, xoay và hủy mua. Xác nhận mua áo mưa giá 1.200 ¥ rồi kiểm tra lịch sử ngân hàng. Về phòng, thay áo, đóng game và tải lại. Phối từ đồ đã có không trừ tiền. Thời tiết và trang phục không cộng trừ HP, Stress hoặc lương.
3. Trong bốn lượt cuối tuần, chụp ảnh với hàng xóm ở bờ sông. Sau khi thay áo, ảnh vẫn giữ bộ đồ lúc chụp. Ảnh có trước tính năng này dùng trang phục mặc định.
4. Mở Nhật ký Osaka → Ngã rẽ tương lai. Chọn mục tiêu, đến lớp chọn hướng nghề, về phòng bàn với gia đình. Có thể thay đổi lựa chọn. Sau khi tất toán và gửi đủ 2.000.000 ¥, trở về phòng để so sánh hai kết cục. Chỉ xác nhận một kết cục trên mỗi ô. Đọc lại từ nhật ký và tiếp tục chế độ Tự do.
5. Chạy `npm test`, `npm run test:api`, `npm run lint` và `npm run build`. Bài kiểm thử API dùng cơ sở dữ liệu riêng để xác nhận mua trùng, giao dịch cuối cùng và việc khóa kết cục.
