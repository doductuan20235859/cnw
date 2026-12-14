# XKLĐ Simulator · Mô tả cách chơi và hướng triển khai

Người chơi vào vai một lao động Việt Nam tại Nhật Bản, bắt đầu với nghề đào củ sen. Học tiếng Nhật giúp tăng tiền công và mở thêm lựa chọn nghề nghiệp. Người chơi cân đối sinh hoạt, đầu tư dụng cụ và phòng trọ, trả khoản nợ xuất khẩu lao động rồi gửi tiền về giúp gia đình tại Việt Nam.

> **Bản mở rộng đã tích hợp trong game.** Mục 1–10 mô tả luật gốc. Mục 11 bổ sung chế độ Thử thách và các kết cục thua. Mục 12–14 mô tả nghề mới, hoạt động sinh hoạt và minigame du lịch cho cả hai chế độ. Mục 15 có ví dụ và tình huống kiểm thử. Tài khoản lưu nhiều hành trình qua API và MongoDB. Người chơi khách giữ bản cục bộ trên trình duyệt.

## 1. Bốn chỉ số nhân vật

| Chỉ số | Ý nghĩa | Thay đổi khi |
| --- | --- | --- |
| **Sức khỏe** | Thể trạng của nhân vật, tối đa 100 | Giảm khi làm việc. Tăng khi mua đồ ăn, nghỉ tại phòng trọ hoặc phục hồi tại phòng khám. |
| **Tiền bạc** | Số tiền đang có, tính bằng yên Nhật | Tăng khi nhận tiền công. Giảm khi mua thực phẩm, dụng cụ, nội thất, đi du lịch, trả nợ hoặc gửi tiền về nhà. |
| **Tiếng Nhật** | Số chữ Kana cơ bản đã thành thạo, tối đa 92 điểm | Mỗi chữ mới được xác nhận thành thạo qua bài kiểm tra cuối bài đóng góp 1 điểm. Trình độ cao hơn cho mức tiền công cao hơn. |
| **Stress** | Mức căng thẳng từ 0 đến 100, càng thấp càng tốt | Tăng khi làm việc, chịu áp lực nợ hoặc học nhiều. Giảm khi nghỉ ngơi, giải trí, ăn một số món, đạt mốc tài chính hoặc hoàn thành chuyến đi hợp lệ. Xem mục 10. |

## 2. Sáu mục chơi

### Công việc — Chọn nghề và nhận ca

Mở **Bảng việc làm** để so sánh tiền công dự kiến, HP tiêu hao, Stress và yêu cầu tiếng Nhật. Đào sen là lựa chọn mặc định. Bốc vác, nhà máy, giao hàng và văn phòng có luật riêng ở mục 12.

- Khi vào ruộng, nhân vật tự chạy đến khóm sen và đứng chờ. Thanh lực bắt đầu chạy ngay dưới hoạt cảnh.
- Khi đào được củ sen, người chơi nhận tiền công và mất một phần sức khỏe. Giao diện hiển thị ngay số tiền nhận được, sức khỏe đã giảm và số dư mới.
- Tiền công được tính theo điểm tiếng Nhật tại thời điểm hoàn thành lượt đào. Khi trình độ tiếng Nhật tăng, mức tiền công của những lượt đào tiếp theo cũng tăng.
- Nhấn Space hoặc nút **Đào** để chốt lực. Nhân vật cúi xuống nhặt củ sen ngay tại chỗ. Xem luật chi tiết ở mục 6.

### Đi chợ — Mua thực phẩm hồi sức

- Mỗi món có tên, giá và lượng sức khỏe hồi phục. **Món có giá cao hơn hồi nhiều sức khỏe hơn.**
- Người chơi chọn món và thanh toán bằng tiền đang có. Nếu thiếu tiền, giao diện báo lý do và giao dịch dừng tại bước kiểm tra.
- Chợ có 15 món xếp theo giá tăng dần, từ bánh quy giá 100 ¥ hồi 2 sức khỏe đến gà quay giá 2.000 ¥ hồi 80 sức khỏe. Mua là ăn ngay. Khi đầy sức khỏe, chỉ có thể mua món giúp giảm Stress nếu vẫn còn căng thẳng.
- Khi đặt tủ lạnh trong phòng, các món ăn hồi thêm 10% sức khỏe, làm tròn đến điểm gần nhất. Thẻ món ăn hiển thị lượng hồi phục đã tính thưởng.

### Tiếng Nhật — Học để tăng tiền công

- Người chơi học 46 chữ Hiragana và 46 chữ Katakana qua bài học, luyện tập và kiểm tra. Xem chi tiết ở [mục 5](#5-module-học-tiếng-nhật).
- Chỉ khi vượt qua bài kiểm tra cuối bài, các chữ mới trong bài mới được tính là thành thạo. Mỗi chữ đóng góp 1 điểm tiếng Nhật.
- Giao diện hiển thị tiến độ và điểm vừa nhận. Game Store dùng điểm mới cho cơ chế tính tiền công của lượt đào tiếp theo. Việc triển khai module học không tự thay đổi công thức tiền công.

### Phòng trọ — Nghỉ ngơi và trang trí

- Nhấn vào giường hoặc đệm để hồi sức miễn phí. Sau mỗi lần nghỉ thành công, người chơi cần chờ 10 phút theo thời gian thực.
- Mua, đặt, thay hoặc cất nội thất để thay đổi căn phòng. Chọn bàn học để học tiếng Nhật, tủ lạnh để đi chợ hoặc gương để xem nhân vật.
- Phòng có 5 cấp dựa trên số món đã mua. Xem bảng giá, công dụng và điều kiện lên cấp ở [mục 7](#7-module-phòng-trọ).

### Ngân hàng — Trả nợ và gửi tiền về nhà

- Theo dõi khoản nợ ban đầu 500.000 ¥, chủ động trả từng phần để mở khóa gửi tiền về gia đình.
- Xem tin nhắn, sự thay đổi của ngôi nhà tại Việt Nam và lịch sử thu chi. Xem chi tiết ở [mục 8](#8-module-ngân-hàng).

### Du lịch — Khám phá Nhật Bản

- Mua vé bằng tiền tích lũy, tự chọn lịch trình và tương tác trong khung cảnh. Mỗi chuyến có 6 điểm thời gian.
- Đóng dấu hộ chiếu, lưu ảnh, gửi bưu thiếp và trang trí phòng trọ. Xem chi tiết ở [mục 9](#9-module-du-lịch-nhật-bản).

## 3. Vòng lặp chơi

1. **Chọn việc kiếm tiền** theo thể trạng, trình độ tiếng Nhật và số tiền còn thiếu trong kỳ.
2. **Nghỉ tại phòng trọ** khi đến lượt hoặc **đi chợ** để hồi sức ngay bằng đồ ăn.
3. **Học tiếng Nhật và vượt qua bài kiểm tra cuối bài** để thành thạo chữ mới, tăng điểm và nâng mức tiền công.
4. **Nâng cấp phòng trọ** bằng tiền tích lũy. Giường và thiết bị làm mát giúp hồi nhiều sức hơn mỗi lần nghỉ. Tủ lạnh tăng lượng hồi sức từ thực phẩm.
5. **Trả nợ và gửi tiền về nhà.** Sau khi trả hết nợ, tích lũy 2.000.000 ¥ tiền gửi để đạt thành tựu **Hành trình đổi đời**.
6. **Xem lịch và quay lại làm việc.** Kiểm tra số lượt còn lại trước kỳ thu tiền trọ và hạn trả nợ nếu chơi Thử thách.

Người chơi có thể dành một phần thu nhập để đi du lịch ngay cả khi còn nợ. Sáu mục dùng chung sức khỏe, tiền, điểm tiếng Nhật và Stress của cùng một nhân vật.

## 4. Hướng triển khai trong project

| Phần | Cách triển khai |
| --- | --- |
| **Trạng thái chung** | Zustand quản lý `farm.health`, `farm.money`, tiến trình học `study` và phòng trọ `home` trong `src/stores/gameStore.js`. Hàm `japanesePoints(study)` đếm số chữ đã thành thạo. |
| **Luật chơi** | `lotusRules.js` xử lý đào sen, dụng cụ và thực phẩm. `studyProgress.js` chấm bài và mở khóa bài học. `homeRules.js` xử lý nội thất, nghỉ ngơi và phần thưởng từ tủ lạnh. |
| **Ngân hàng** | `src/features/bank/` quản lý luật trả nợ, gửi tiền, các mốc và lịch sử. Mọi giao dịch dùng chung số dư `farm.money`. |
| **Du lịch** | `src/features/travel/` quản lý điểm đến, lịch trình, hoạt động, ảnh, đồ lưu niệm và nhật ký. |
| **Giao diện** | `src/pages/LotusPreview.jsx` hiển thị nhân vật và điều hướng giữa sáu mục chơi. |
| **Stress** | `src/features/stress/` quản lý cấu hình, các mức hiệu suất, ngưỡng quá tải và quy tắc thay đổi Stress. |
| **Bản lưu** | Khi đăng nhập, frontend gửi hành động tới `/api/journeys/:id/commands` để backend cập nhật MongoDB và trả trạng thái cho Zustand. Chế độ khách dùng `localStorage` với khóa `xkld-simulator-demo`. Bản lưu cũ được bổ sung dữ liệu mặc định cho các mục còn thiếu. |

### Thông số khởi đầu

- Nhân vật bắt đầu với 80/100 sức khỏe, 4.500 ¥, 0 điểm tiếng Nhật và 20/100 Stress. Ban đầu, nhân vật đào bằng tay.
- Khoản nợ ban đầu là 500.000 ¥. Tổng tiền đã trả và tổng tiền gửi về gia đình đều bắt đầu từ 0 ¥.
- Phòng trọ bắt đầu ở cấp 1 với đệm ngủ cũ đã đặt sẵn. Người chơi có thể nghỉ ngay để hồi 10 sức khỏe.

### Tiêu chí kiểm tra bản đầu

- Đào thành công làm tăng tiền và giảm sức khỏe đúng một lần cho mỗi lượt.
- Mua thực phẩm trừ đúng giá. Món giá cao hơn hồi nhiều sức hơn. Khi thiếu tiền, giao diện hiển thị lý do.
- Vượt qua bài kiểm tra cuối bài làm tăng điểm đúng theo số chữ mới thành thạo. Làm lại bài đã hoàn thành giữ nguyên điểm. Khi trình độ tăng, lượt đào tiếp theo nhận tiền công theo công thức của game.
- Mua nội thất trừ tiền đúng một lần. Thay hoặc cất đồ giữ nguyên quyền sở hữu, tổng giá trị và cấp phòng.
- Tải lại trang giữ nguyên cách bố trí và thời gian chờ nghỉ. Cả sáu màn hình cùng hiển thị các chỉ số đã cập nhật.
- Kiểm tra khóa gửi tiền khi còn nợ, xác nhận giao dịch một lần, số dư sau giao dịch và các mốc khi tải lại trang.

## 5. Module học tiếng Nhật

### 5.1. Phạm vi và dữ liệu

Module dành cho người mới học. Phạm vi gồm **46 chữ Hiragana cơ bản và 46 chữ Katakana cơ bản**, tổng cộng **92 ký tự**. Kanji, ngữ pháp, từ vựng, âm đục và âm ghép nằm ngoài phạm vi giai đoạn này.

Mỗi ký tự có ID riêng, chữ Kana, cách đọc Romaji, hàng chữ và thông tin phát âm. Dữ liệu nét viết có thể bổ sung khi có nguồn. Tiến trình theo ID phân biệt ba trạng thái **chưa học**, **đang học** và **đã thành thạo**.

### 5.2. Trung tâm tiếng Nhật và bảng chữ cái

- Trung tâm hiển thị số chữ đã thành thạo trên 92, thanh tiến trình chung, hai thẻ Hiragana và Katakana cùng tiến độ riêng trên 46, danh sách bài, nút tiếp tục bài gần nhất và mục ôn tập.
- Từ mỗi bảng chữ cái, người chơi vào được bảng Kana, bài học, flashcard, trắc nghiệm, ghép cặp, luyện nghe, luyện viết và ôn tập.
- Bảng Kana hiển thị các ô theo hàng chữ. Mỗi ô có Kana và Romaji, có tùy chọn ẩn Romaji để tự kiểm tra. Màu hoặc biểu tượng phân biệt trạng thái học tập.
- Nhấp vào một ô để xem Kana cỡ lớn, cách đọc, nút nghe, trạng thái học và thứ tự nét viết nếu có dữ liệu.

### 5.3. Lộ trình 20 bài học

Mỗi bảng có 10 bài, mở khóa tuần tự trong bảng đó. Người chơi chọn Hiragana hoặc Katakana để bắt đầu và có thể học lại các bài đã hoàn thành.

| Bài | Nội dung | Hiragana | Katakana |
| --- | --- | --- | --- |
| 1 | Nguyên âm | あ い う え お | ア イ ウ エ オ |
| 2 | Hàng K | か き く け こ | カ キ ク ケ コ |
| 3 | Hàng S | さ し す せ そ | サ シ ス セ ソ |
| 4 | Hàng T | た ち つ て と | タ チ ツ テ ト |
| 5 | Hàng N | な に ぬ ね の | ナ ニ ヌ ネ ノ |
| 6 | Hàng H | は ひ ふ へ ほ | ハ ヒ フ ヘ ホ |
| 7 | Hàng M | ま み む め も | マ ミ ム メ モ |
| 8 | Hàng Y | や ゆ よ | ヤ ユ ヨ |
| 9 | Hàng R | ら り る れ ろ | ラ リ ル レ ロ |
| 10 | Hàng W và N | わ を ん | ワ ヲ ン |

Quy trình mỗi bài gồm **làm quen chữ mới → luyện ghi nhớ → kiểm tra cuối bài**.

### 5.4. Các chế độ luyện tập

| Chế độ | Tương tác |
| --- | --- |
| **Flashcard** | Mặt trước là Kana, mặt sau là Romaji. Nhấp để lật thẻ với hiệu ứng CSS. Có điều khiển tiến, lùi, phát âm, xáo trộn, đánh dấu đã nhớ hoặc chưa nhớ và hiển thị tiến độ. |
| **Trắc nghiệm** | Hai dạng nhìn Kana chọn Romaji và nhìn Romaji chọn Kana. Mỗi câu có bốn phương án khác nhau với một đáp án đúng. Xáo trộn thứ tự câu và đáp án. Với bài chỉ có ba chữ, lấy thêm đáp án nhiễu từ cùng bảng chữ cái. Sau khi trả lời, khóa câu, báo đúng hoặc sai, hiện đáp án đúng khi trả lời sai và cập nhật số câu đúng. Cuối bài liệt kê các chữ trả lời sai. |
| **Ghép cặp** | Nhấp chọn một Kana và một Romaji. Ghép đúng thì khóa hoặc ẩn cặp đó. Ghép sai có hiệu ứng rung và được thử lại. Hiển thị số cặp đã ghép, thời gian hoàn thành và số lần ghép sai. |
| **Luyện nghe** | Nghe một ký tự rồi chọn Kana trong bốn đáp án. Có phát tự động lúc bắt đầu câu, nghe lại, nghe chậm và hiển thị kết quả. Giải pháp ưu tiên là Web Speech API với `ja-JP`. Khi thiếu giọng tiếng Nhật hoặc thiết bị không hỗ trợ, báo rõ và cho phép bỏ qua. |
| **Luyện viết** | Viết từng chữ bằng chuột, bút hoặc cảm ứng trên bảng vuông. Có thể ẩn mẫu mờ, hoàn tác, xóa, kiểm tra chữ và bỏ qua chữ khó khi luyện cả bảng. |
| **Ôn tập** | Có thể chọn chữ chưa thành thạo, chữ hay sai, toàn bộ Hiragana, toàn bộ Katakana hoặc cả hai bảng. Ưu tiên ký tự mà người chơi thường nhầm. |

### 5.5. Kiểm tra cuối bài và điểm tiếng Nhật

- **Viết theo mẫu** là thử thách mặc định. Các chữ trong bài xuất hiện theo thứ tự ngẫu nhiên. Viết đúng ngay lần đầu được một sao và tăng chuỗi đúng. Khi AI đọc ra chữ khác, chuỗi trở về 0 và người chơi được sửa đến khi đúng. Khi nét chưa rõ, người chơi có thể bổ sung nét mà vẫn giữ chuỗi. Viết đúng đủ các chữ thì qua bài.
- Trình duyệt dùng ONNX Runtime Web và mô hình [LT8 Japanese Handwriting](https://huggingface.co/LT8/japanese-handwriting-onnx/tree/7e4fa1096b1fd4dc1afb9f8ffc5b9d936adb2839) trong `public/models/kana`. Chỉ nét người chơi được đưa vào mô hình. Game đối chiếu thêm với mẫu nếu nét tô khớp sát. Ảnh viết tay được xử lý cục bộ và chỉ lưu kết quả học.
- Người chơi cũng có thể chọn **Trắc nghiệm** với hai chiều **Kana → Romaji** và **Romaji → Kana**. Đạt khi trả lời đúng toàn bộ câu hỏi. Nếu chưa đạt, người chơi xem lại chữ sai rồi thi lại.
- Khi đạt, hệ thống hoàn thành bài, đánh dấu các chữ của bài là đã thành thạo, mở bài tiếp theo trong cùng bảng, cập nhật tiến độ và hiển thị lời chúc mừng.
- Mỗi ID ký tự đã thành thạo đóng góp **1 điểm**. Hiragana và Katakana mỗi bảng tối đa 46 điểm, tổng tối đa 92. Ví dụ, đạt bài nguyên âm Hiragana lần đầu cho 5 điểm.
- Xem bảng, flashcard, tập viết và các lượt luyện thông thường giúp ghi nhớ. Việc xác nhận thành thạo và cập nhật điểm thực hiện qua kiểm tra cuối bài. Học lại hoặc nộp lại bài đã hoàn thành không cộng thêm điểm cho các chữ đã tính.

### 5.6. Lưu tiến trình và tích hợp Game Store

Lưu các bài đã hoàn thành, ID chữ đã thành thạo, số lần đúng/sai theo ký tự, kết quả kiểm tra, bài gần nhất và tổng điểm tiếng Nhật trong cơ chế lưu game hiện có. Dùng danh sách ID thành thạo làm căn cứ đối chiếu tổng điểm, để tải lại trang hoặc học lại vẫn cho cùng điểm.

Cập nhật điểm tiếng Nhật trong Game Store chung sau khi xác nhận bài đạt. Màn hình nhân vật và cơ chế tính tiền công đọc điểm từ trạng thái chung. Phạm vi tích hợp là tiến trình và điểm học, còn công thức tiền công thuộc module Công việc.

### 5.7. Giao diện và tổ chức mã nguồn

- Giữ phong cách Pixel Art kết hợp giao diện học hiện đại và đồng nhất với hệ thống thiết kế của game. Dùng tiếng Việt, chữ Nhật cỡ lớn và font hỗ trợ tiếng Nhật như Noto Sans JP.
- Hỗ trợ desktop và mobile. Hiển thị tiến độ, biểu tượng bài đã hoàn thành hoặc bị khóa, phản hồi đúng/sai, chuyển câu và màn chúc mừng khi đạt bài.
- Tổ chức dưới `features/study/`. Tách `data/` cho Kana và bài học, `components/` cho bảng chữ, flashcard, trắc nghiệm và các bài luyện, `pages/` cho màn trung tâm và luồng học, `hooks/` hoặc `utils/` cho âm thanh, sinh câu hỏi, xáo trộn và tiến độ. Dùng một bộ component nhận dữ liệu để hiển thị 92 chữ.
- Có thể tham khảo cách tổ chức bài học từ các ứng dụng học Kana. Dùng giao diện và tài nguyên phù hợp với project hiện tại.

### 5.8. Thứ tự triển khai và kiểm tra

1. Tạo dữ liệu Kana, bảng tương tác và 20 bài học có mở khóa tuần tự.
2. Làm flashcard, trắc nghiệm, kiểm tra cuối bài, lưu tiến trình và tích hợp điểm với Game Store.
3. Bổ sung ghép cặp, phát âm và luyện nghe, ôn tập, luyện viết và hiệu ứng.
4. Kiểm tra đủ 46 chữ mỗi bảng, cả hai chiều câu hỏi, bài ba chữ có đủ bốn đáp án, điều kiện đạt toàn bộ, mở khóa đúng bài, điểm tối đa 92, học lại không cộng điểm và tải lại giữ tiến trình.
5. Kiểm tra trên desktop và mobile, bao gồm thao tác bằng cảm ứng và trường hợp thiếu giọng Nhật. Chạy lint và build khi triển khai mã.

## 6. Mini-game đào củ sen

### Ruộng và lượt đào

Mỗi lượt bắt đầu bằng cảnh nhân vật chạy đến khóm sen. Khi nhân vật dừng lại, thanh lực 0–100 xuất hiện dưới cảnh và con trỏ chạy qua lại.

Người chơi bấm Space hoặc **Đào** để chốt lực. Nhân vật cúi xuống, kéo củ sen lên rồi giữ củ trong tay khi kết quả hiện ra. Hệ thống chọn loại củ theo trọng số, tính tiền công theo lực và cập nhật sức khỏe, thu nhập, bộ sưu tập một lần. Củ bị gãy vẫn tốn sức. Hủy trước khi chốt lực thì chưa tốn sức. Bấm **Tiếp tục đào** để bắt đầu lượt kế tiếp. Khi thiếu sức, người chơi có thể đi chợ hoặc về phòng trọ nghỉ ngơi.

### Loại củ và tiền công

| Loại | Độ hiếm | Xác suất | Hệ số |
| --- | --- | ---: | ---: |
| Nhỏ | Common | 25% | 0,6 |
| Thường | Common | 45% | 1,0 |
| Lớn | Uncommon | 20% | 1,5 |
| Khổng lồ | Rare | 7% | 2,5 |
| Vàng | Epic | 2% | 5,0 |
| Huyền thoại | Legendary | 1% | 10,0 |

Tiền công cơ bản bằng **420 + 4 × số chữ Kana đã thành thạo**. Tiền nhận bằng tiền cơ bản nhân hệ số loại củ, hệ số chất lượng và hệ số Stress lúc bắt đầu lượt, làm tròn một lần đến yên. Ví dụ, 20 điểm tiếng Nhật, củ lớn, lượt hoàn hảo và Stress 30 cho 500 × 1,5 × 1,5 × 1 = **1.125 ¥**.

| Lực khi đào bằng tay | Chất lượng | Hệ số |
| --- | --- | ---: |
| 0–19 hoặc 81–100 | Bị gãy | 0,4 |
| 20–34 hoặc 66–80 | Bình thường | 1,0 |
| 35–44 hoặc 56–65 | Nguyên vẹn | 1,3 |
| 45–55 | Hoàn hảo | 1,5 |

### Dụng cụ, bộ sưu tập và thống kê

| Dụng cụ | Giá | Sức khỏe/lượt | Vùng hoàn hảo |
| --- | ---: | ---: | --- |
| Đào bằng tay | Miễn phí | 8 | 45–55 |
| Xẻng cơ bản | 5.000 ¥ | 6 | 43–57 |
| Xẻng cao cấp | 20.000 ¥ | 4 | 40–60 |
| Dụng cụ chuyên dụng | 50.000 ¥ | 3 | 36–64 |
| Thiết bị đào hiện đại | 150.000 ¥ | 2 | 30–70 |

Mua dụng cụ một lần khi đủ tiền và tự động trang bị. Có thể chuyển sang dụng cụ đã sở hữu miễn phí. Mỗi lúc chỉ dùng một dụng cụ. Khi vùng hoàn hảo rộng hơn, các vùng khác thu hẹp tương ứng. Xác suất loại củ giữ nguyên.

Kết quả lượt đào hiển thị hình minh họa, loại củ, độ hiếm, lực, chất lượng, cách tính thu nhập và sức khỏe đã tiêu hao. Màu kết quả thay đổi theo độ hiếm, củ vàng và huyền thoại có hiệu ứng riêng. Bộ sưu tập hiển thị số loại đã khám phá trên 6, số lượng và kỷ lục từng loại. Thống kê lưu tổng số củ, số lượt hoàn hảo hoặc bị gãy, tổng thu nhập, kỷ lục, tỷ lệ hoàn hảo và dụng cụ đang dùng.

## 7. Module Phòng trọ

### 7.1. Không gian và cách tương tác

Chọn **Phòng trọ** trên thanh điều hướng để vào `/game/home`. Căn phòng 2D theo phong cách Pixel Art có khu ngủ, góc học tập, khu ăn uống, góc giải trí, chỗ lưu trữ và các vị trí trang trí. Bên dưới phòng là số món đã mua, tổng giá trị, sức khỏe hồi mỗi lần nghỉ và tiến độ lên cấp.

Di chuột hoặc dùng phím Tab để xem tên và hành động của từng món. Nhấn hoặc chạm vào món đồ để tương tác.

| Vật dụng | Hành động trong phòng |
| --- | --- |
| Giường hoặc đệm | Nghỉ ngơi và hồi sức nếu đủ điều kiện. |
| Gương trên cánh tủ | Xem tên, tuổi, ảnh đại diện và bốn chỉ số nhân vật. |
| Tủ đồ | Xem tất cả nội thất đã sở hữu, kể cả đệm mặc định. |
| Bàn ăn hoặc tủ lạnh | Mở mục Đi chợ. |
| Bàn gấp hoặc giá sách | Xem số chữ đã thành thạo trên 92, số bài đã qua trên 20 và chọn vào học. |
| Bàn học | Mở Trung tâm tiếng Nhật. |
| Máy tính thường hoặc máy tính gaming | Vào học tiếng Nhật hoặc xem phong cảnh. |
| Tivi | Xem cảnh ruộng sen hoặc phố Nhật Bản. Nhấn **Đổi kênh** để chuyển cảnh. |
| Đèn bàn hoặc đèn trang trí | Bật hoặc tắt riêng từng đèn. |
| Nội thất khác | Xem công dụng, cất đồ hoặc chọn món thay thế cùng vị trí nếu đã sở hữu. |

Gương, tủ đồ và bàn ăn có sẵn trong phòng. Khi bật **Trang trí phòng**, nhấn món nội thất đã đặt để thay hoặc cất. Nhấn **Xong** để trở về chế độ tương tác thông thường.

### 7.2. Mua và sắp xếp nội thất

1. Chọn **Mua nội thất**. Cửa hàng có **31 món thuộc 5 danh mục**, gồm đệm mặc định và 30 món có thể mua.
2. Lọc theo danh mục, trạng thái sở hữu hoặc giá. Bộ lọc **Vừa túi tiền** dựa trên số dư hiện tại. Các khoảng giá còn lại là đến 5.000 ¥, trên 5.000 đến 20.000 ¥ và trên 20.000 ¥.
3. Xem hình, tên, công dụng, giá và món sẽ bị thay thế. Nếu thiếu tiền, nút mua hiển thị số tiền còn thiếu.
4. Nhấn **Mua và đặt**. Game trừ tiền một lần, ghi nhận quyền sở hữu và đặt món mới vào phòng. Nếu vị trí đã có đồ, món cũ chuyển vào tủ. Giao dịch thiếu tiền hoặc mua trùng bị từ chối trước khi cập nhật dữ liệu.
5. Chọn **Tủ đồ** để xem đồ đang dùng hoặc đã cất. Dùng **Cất vào tủ** và **Đặt vào phòng** để đổi cách bố trí miễn phí.

Mỗi món có vị trí cố định. Các nhóm dùng chung một vị trí gồm giường và đệm, hai loại bàn học, quạt và điều hòa, hai loại tivi, hai loại máy tính. Mỗi nhóm chỉ dùng một món tại một thời điểm. Chỉ món đang đặt trong phòng mới có hiệu lực.

### 7.3. Nghỉ ngơi và hồi sức

Nhấn **Nghỉ ngơi** hoặc chọn trực tiếp giường hay đệm. Người chơi cần đặt chỗ ngủ, hết thời gian chờ và còn thiếu sức khỏe hoặc có Stress. Nếu đã cất chỗ ngủ, có thể đặt lại đệm mặc định miễn phí từ tủ đồ.

**Sức khỏe hồi mỗi lần nghỉ = mức hồi của giường hoặc đệm + mức thưởng của thiết bị làm mát.** Sức khỏe sau khi nghỉ tối đa 100. Ví dụ, giường đơn và điều hòa cho 25 + 10 = 35 điểm. Nếu nhân vật đang có 80 sức khỏe, lần nghỉ đó hồi thực tế 20 điểm.

Sau một lần nghỉ thành công, đồng hồ đếm ngược **10 phút theo thời gian thực**. Rời phòng, tải lại trang hoặc đổi giường đều giữ nguyên thời điểm được nghỉ tiếp. Khi chưa đủ điều kiện, lần nhấn nghỉ không làm bắt đầu lại đồng hồ.

Tủ lạnh tác động đến đồ ăn ở chợ. Khi tủ lạnh đang đặt trong phòng, lượng hồi của từng món bằng `Math.round(mức hồi cơ bản × 1,1)`. Ví dụ, mì ramen tăng từ 20 lên 22 điểm, sushi từ 35 lên 39 điểm. Khi cất tủ lạnh, chợ áp dụng lại mức hồi cơ bản.

### 7.4. Danh mục và giá nội thất

#### Giường và đệm

| Món | Giá | Sức khỏe mỗi lần nghỉ |
| --- | ---: | ---: |
| Đệm ngủ cũ | Mặc định | +10 |
| Đệm ngủ cao cấp | 3.000 ¥ | +15 |
| Giường đơn | 15.000 ¥ | +25 |
| Giường đôi | 35.000 ¥ | +40 |
| Giường cao cấp | 80.000 ¥ | +60 |

#### Học tập

| Món | Giá | Công dụng |
| --- | ---: | --- |
| Bàn gấp | 2.000 ¥ | Mở góc học tập và xem tiến độ Kana. |
| Bàn học | 8.000 ¥ | Mở Trung tâm tiếng Nhật. |
| Ghế làm việc | 12.000 ¥ | Thêm chỗ ngồi ở góc học tập. |
| Đèn bàn | 3.000 ¥ | Bật hoặc tắt đèn góc học tập. |
| Giá sách | 10.000 ¥ | Xem số chữ và bài đã học. |
| Máy tính | 80.000 ¥ | Học tiếng Nhật hoặc xem phong cảnh. |

Người chơi vẫn cần vượt qua bài kiểm tra cuối bài để nhận điểm tiếng Nhật theo mục 5.5.

#### Thiết bị gia dụng

| Món | Giá | Công dụng |
| --- | ---: | --- |
| Quạt điện | 5.000 ¥ | Hồi thêm 2 sức khỏe mỗi lần nghỉ. |
| Điều hòa | 40.000 ¥ | Hồi thêm 10 sức khỏe mỗi lần nghỉ, thay cho quạt. |
| Tủ lạnh | 20.000 ¥ | Tăng 10% lượng hồi sức từ thực phẩm. |
| Lò vi sóng | 12.000 ¥ | Trang trí bếp. Chức năng nấu ăn chưa khả dụng. |
| Nồi cơm điện | 8.000 ¥ | Trang trí bếp. Chức năng nấu ăn chưa khả dụng. |
| Máy giặt | 35.000 ¥ | Trang trí khu giặt đồ. |

#### Giải trí

| Món | Giá | Công dụng |
| --- | ---: | --- |
| Radio | 3.000 ¥ | Trang trí góc giải trí. |
| Tivi nhỏ | 15.000 ¥ | Xem và chuyển kênh phong cảnh. |
| Tivi màn hình lớn | 50.000 ¥ | Thay tivi nhỏ bằng màn hình rộng. |
| Sofa | 30.000 ¥ | Thêm chỗ ngồi ở góc giải trí. |
| Máy chơi game | 45.000 ¥ | Đặt cạnh tivi và chọn chơi game để thư giãn. |
| Bộ máy tính gaming | 150.000 ¥ | Thay máy tính thường để học hoặc xem phong cảnh. |

#### Trang trí

| Món | Giá | Vị trí hoặc công dụng |
| --- | ---: | --- |
| Cây cảnh nhỏ | 1.000 ¥ | Cạnh giường. |
| Chậu hoa | 2.000 ¥ | Bên cửa sổ. |
| Tranh treo tường | 3.000 ¥ | Tranh phong cảnh ở khu vực tủ đồ. |
| Rèm cửa | 4.000 ¥ | Hai bên cửa sổ. |
| Thảm trải sàn | 5.000 ¥ | Giữa phòng. |
| Đèn trang trí | 6.000 ¥ | Bật hoặc tắt đèn cạnh giường. |
| Bể cá | 15.000 ¥ | Góc phòng gần sofa. |
| Đồng hồ treo tường | 2.000 ¥ | Trên tường cạnh tủ đồ. |

### 7.5. Năm cấp phòng trọ

Cấp phòng tính theo số món khác nhau đã mua, kể cả đồ đã cất. Đệm mặc định chỉ tính vào số món trong **Tủ đồ**. Tổng giá trị nội thất bằng tổng giá mua của những món đã sở hữu. Mua đủ 30 món có giá trị **699.000 ¥**.

| Cấp | Tên cấp | Số món tối thiểu đã mua |
| ---: | --- | ---: |
| 1 | Mới sang Nhật | 0 |
| 2 | Ổn định cuộc sống | 3 |
| 3 | Đầy đủ tiện nghi | 8 |
| 4 | Cuộc sống thoải mái | 15 |
| 5 | Ngôi nhà mơ ước | 25 |

Ví dụ, với 4.500 ¥ ban đầu, người chơi có thể mua cây cảnh nhỏ và bàn gấp hết 3.000 ¥, còn 1.500 ¥. Tủ đồ lúc này có 3 món gồm cả đệm cũ. Phòng vẫn ở cấp 1 vì mới mua 2 món. Mua thêm một món khác sẽ lên cấp 2.

### 7.6. Hiệu ứng, dữ liệu và kiểm tra

Phòng hiển thị hiệu ứng khi đặt đồ, thanh toán, hồi sức và lên cấp. Khi nghỉ, chữ **Zzz** xuất hiện trên chỗ ngủ. Quạt có cánh quay, tivi phát sáng và đèn đổi độ sáng khi bật hoặc tắt.

- `shared/features/home/homeRules.js` quy định giá, vị trí dùng chung, cấp phòng, mức hồi sức và thời gian chờ.
- `RoomScene.jsx` đặt ảnh nội thất theo vị trí cố định trên nền phòng. `FurnitureShop.jsx` quản lý danh mục và bộ lọc. `HomePage.jsx` xử lý tương tác, thông tin phòng và đồng hồ. Ảnh nằm trong `public/assets/home/`.
- Game Store lưu danh sách sở hữu (`home.owned`), món đang đặt theo vị trí (`home.equipped`), trạng thái đèn (`home.lights`), tổng giá trị (`home.value`), cấp phòng (`home.level`) và thời điểm nghỉ thành công gần nhất (`home.lastRest`). Lượt nghỉ tiếp theo mở sau 600.000 mili giây kể từ mốc này.
- Khi kiểm tra bản lưu, cần đối chiếu số dư và sức khỏe ở cả phòng, chợ và ruộng sen. Thử thay quạt bằng điều hòa, cất tủ lạnh, đổi giường trong lúc chờ và tải lại trang để kiểm tra hiệu ứng của từng món.

## 8. Module Ngân hàng

### 8.1. Mục tiêu và số dư

Vào **Ngân hàng** tại `/game/bank` để xem **Tổng quan**, **Trả nợ**, **Gia đình** và **Lịch sử giao dịch**. Mọi khoản tiền đều là yên ảo trong game. Số dư chung của nhân vật dùng cho cả sinh hoạt, đầu tư, trả nợ và gửi tiền về nhà.

Khoản nợ **500.000 ¥** đại diện cho chi phí học ngoại ngữ, hồ sơ, di chuyển và các khoản chuẩn bị sang Nhật. Lãi suất và phí bằng 0. Chế độ Tự do cho phép trả bất kỳ lúc nào. Chế độ Thử thách có hạn trả ở mục 11. Nhân vật nhận trọn tiền công sau mỗi lượt làm việc.

### 8.2. Trả nợ

1. Chọn nhanh 1.000 ¥, 5.000 ¥, 10.000 ¥, 50.000 ¥ hoặc 100.000 ¥, hoặc nhập số yên nguyên dương. **Trả tối đa** chọn số nhỏ hơn giữa tiền mặt và nợ còn lại.
2. Kiểm tra số dư hiện tại, số tiền trả, số dư sau giao dịch và nợ còn lại. Ví dụ, trả 1.000 ¥ từ 4.500 ¥ ban đầu sẽ còn 3.500 ¥ tiền mặt và 499.000 ¥ tiền nợ.
3. Xác nhận để hoàn tất. Mỗi lần xác nhận hợp lệ giảm tiền mặt và dư nợ cùng một lượng, tăng tổng đã trả và tạo một dòng lịch sử. Hủy, nhập sai, vượt số dư hoặc dư nợ và nhấn xác nhận trùng đều không phát sinh thêm giao dịch.

Tiến độ bằng **tổng đã trả ÷ nợ ban đầu × 100%**. Khi vượt nhiều mốc cùng lúc, game ghi nhận từng mốc mới một lần.

| Tiến độ | Tổng đã trả | Danh hiệu |
| ---: | ---: | --- |
| 0% | 0 ¥ | Khởi đầu nơi đất khách |
| 10% | 50.000 ¥ | Những đồng tiền đầu tiên |
| 25% | 125.000 ¥ | Bước tiến đầu tiên |
| 50% | 250.000 ¥ | Nửa chặng đường |
| 75% | 375.000 ¥ | Sắp thoát khỏi nợ nần |
| 100% | 500.000 ¥ | Tự do tài chính |

Khi dư nợ bằng 0, người chơi nhận huy hiệu **Hoàn thành khoản nợ**, danh hiệu **Tự do tài chính** và mở khóa gửi tiền cùng các mục tiêu gia đình.

### 8.3. Gửi tiền và phát triển gia đình

Sau khi trả hết nợ, vào **Gia đình**, chọn 5.000 ¥, 10.000 ¥, 50.000 ¥, 100.000 ¥ hoặc nhập số yên nguyên dương trong số dư. Xác nhận để trừ tiền và tăng tổng đã gửi. Tiền gửi là khoản chuyển một chiều, miễn phí và tính bằng yên.

Ngôi nhà và cảnh vật thay đổi theo **tổng tiền gửi tích lũy**. Ví dụ, gửi 100.000 ¥ rồi gửi thêm 50.000 ¥ sẽ đạt mốc Gia đình ổn định.

| Tổng đã gửi | Giai đoạn | Thay đổi tại quê nhà |
| ---: | --- | --- |
| 0 ¥ | Khởi đầu | Ngôi nhà cũ của gia đình |
| 50.000 ¥ | Bữa cơm đủ đầy | Cải thiện sinh hoạt |
| 150.000 ¥ | Gia đình ổn định | Mua sắm vật dụng thiết yếu |
| 300.000 ¥ | Sửa sang nhà cửa | Sửa mái nhà và cải tạo nơi ở |
| 600.000 ¥ | Cuộc sống sung túc | Nhà cửa đầy đủ tiện nghi |
| 1.000.000 ¥ | Ngôi nhà mới | Xây nhà mới |
| 2.000.000 ¥ | Hành trình đổi đời | Cuộc sống gia đình ổn định lâu dài |

Mục **Gia đình** lưu lời nhắn khi bắt đầu hành trình, khi trả 50% và 100% khoản nợ, lần gửi đầu tiên và khi tổng gửi đạt 300.000 ¥, 1.000.000 ¥. Mỗi lời nhắn chỉ mở khóa một lần.

### 8.4. Lịch sử, thống kê và bản lưu

- Lọc giao dịch theo tiền công, thực phẩm, dụng cụ, nội thất, du lịch, trả nợ, gửi tiền và tiền thưởng nếu có. Mỗi dòng ghi thời điểm, loại, số tiền có dấu, số dư sau giao dịch và nội dung. Đổi đồ đã sở hữu và nghỉ miễn phí không phát sinh dòng thu chi.
- Tổng quan và lịch sử hiển thị thu nhập, chi tiêu, tiền đã trả, nợ còn lại, tổng đã gửi, số dư và giá trị dụng cụ, nội thất. Tổng chi bao gồm cả tiền trả nợ và gửi về nhà.
- Trạng thái `bank` lưu nợ ban đầu, dư nợ, tổng đã trả, tổng đã gửi, giao dịch, mốc và tin nhắn đã mở khóa. Khoản nợ được khởi tạo một lần. Tải lại trang, sửa thông tin nhân vật hoặc quay lại Ngân hàng đều giữ tiến trình.
- Bản lưu có từ trước khi thêm Ngân hàng giữ số dư, thu nhập, đồ đạc và tiến trình học. Tổng chi cũ được suy ra từ tiền khởi điểm cộng thu nhập rồi trừ số dư. Lịch sử chi tiết bắt đầu từ khi có Ngân hàng.

### 8.5. Thành tựu Hành trình đổi đời

Khi trả hết nợ và gửi về gia đình ít nhất **2.000.000 ¥**, người chơi mở màn hình tổng kết gồm ngôi nhà tại Việt Nam, tổng thu nhập, số củ sen đã đào, số chữ Kana đã thành thạo, dụng cụ sở hữu, cấp phòng trọ và tổng tiền đã gửi. Sau đó người chơi có thể tiếp tục chơi tự do.

## 9. Module Du lịch Nhật Bản

### 9.1. Bản đồ và lịch trình

Vào **Du lịch** tại `/game/travel`. Chọn một điểm trên bản đồ hoặc trong danh sách để xem phong cảnh, hoạt động, nhiệm vụ và quà. Giá dưới đây là giá giả định trong game.

| Điểm đến | Vé | Trải nghiệm | Giai đoạn |
| --- | ---: | --- | --- |
| Núi Phú Sĩ · 富士山 | 15.000 ¥ | Săn ảnh đỉnh núi và bóng núi trên hồ Kawaguchiko | Mở đầu |
| Kyoto · 京都 | 25.000 ¥ | Phố cổ, cổng Torii và Karuta | Mở đầu |
| Osaka · 大阪 | 25.000 ¥ | Phố Dotonbori và làm Takoyaki | Mở đầu |
| Tokyo · 東京 | 20.000 ¥ | Shibuya, gắp thú và ảnh đêm | Mở rộng |
| Nara · 奈良 | 22.000 ¥ | Công viên hươu và bánh senbei | Mở rộng |
| Hiroshima · 広島 | 40.000 ¥ | Miyajima và văn hóa địa phương | Mở rộng |
| Hokkaido · 北海道 | 60.000 ¥ | Nặn người tuyết và lễ hội tuyết | Mở rộng |
| Okinawa · 沖縄 | 80.000 ¥ | Bãi biển, vỏ sò và hoàng hôn | Mở rộng |

Chỉ các điểm đã mở mới có nút lập lịch trình. Chọn hoạt động trong giới hạn **6 TP** để xem dự toán và số dư. TP chỉ dùng cho chuyến hiện tại. Đủ tiền vé là có thể khởi hành. Khi xác nhận, game trừ tiền vé một lần và phát cảnh tàu chạy có thể bỏ qua. Tới nơi, người chơi có thể đổi thứ tự hoặc chọn hoạt động khác bằng cách nhấn vào cảnh.

| Điểm đến | Hoạt động 2 TP | Hoạt động 1 TP |
| --- | --- | --- |
| Phú Sĩ | Chụp đỉnh núi, chụp bóng núi, tìm đồ ven hồ | Ăn 1.000 ¥, mua quà 2.000 ¥ |
| Kyoto | Khám phá Fushimi Inari, tìm đồ phố cổ, chụp cổng Torii, Karuta 500 ¥ | Ăn 1.500 ¥, mua quà 2.000 ¥ |
| Osaka | Làm Takoyaki 500 ¥, khám phá phố ẩm thực, chụp Dotonbori | Ăn 1.500 ¥, mua quà 2.000 ¥ |

Hoạt động không ghi giá được miễn phí. Khi bắt đầu, game kiểm tra địa điểm, TP và tiền, rồi trừ chi phí cùng TP một lần. Lịch sử Ngân hàng ghi các khoản chi dưới loại **Du lịch**. Có thể kết thúc sớm, các khoản đã trả không được hoàn lại. Chuyến đi và lượt chơi đang mở được lưu để khi tải lại có thể chơi lại lượt đã trả phí. Mỗi thời điểm chỉ có một chuyến đang diễn ra.

### 9.2. Chơi tại điểm đến

- **Tìm vật phẩm ẩn.** Nhấn vào vật trong tranh. Dễ có 5 vật và không giới hạn giờ, bình thường có 8 vật trong 90 giây, khó có 12 vật trong 60 giây. Hai gợi ý chỉ làm sáng khu vực cần tìm. Tìm được 60% nhận 1 sao, đủ bộ nhận 2 sao, đủ bộ với tối đa 2 lần sai và không dùng gợi ý nhận 3 sao. Chọn sai không mất sức khỏe.
- **Săn ảnh.** Kéo khung ngắm, chỉnh zoom và chờ ánh sáng thích hợp. Tối đa 3 lần chụp rồi chọn ảnh giữ lại. Điểm gồm độ bao phủ chủ thể (40), bố cục (25), zoom (15), ánh sáng (10) và thời điểm (10). Từ 50, 70 và 85 điểm lần lượt đạt 1, 2 và 3 sao. Lưu thông số khung, thời điểm và điều kiện để tái tạo ảnh. Cùng nhiệm vụ và điều kiện thì giữ ảnh tốt hơn.
- **Takoyaki.** Đổ bột, thêm bạch tuộc, canh lật và lấy bánh khỏi 6 ô độc lập, thêm sốt và topping. Bánh sống, cháy, bình thường, ngon và hoàn hảo được 0, 10, 50, 80 và 100 điểm. Trung bình từ 80 hoàn thành nhiệm vụ, 85 mở món hoàn hảo, 90 nhận huy hiệu Đầu bếp Osaka.
- **Văn hóa và ẩm thực.** Tương tác với người địa phương, đọc Kana và chọn đúng thẻ hoặc món. Có gợi ý Romaji cho người mới. Du lịch không tăng điểm tiếng Nhật hoặc sinh tiền.

### 9.3. Nhiệm vụ và kỷ niệm

Mỗi nơi có bốn nhiệm vụ, mỗi nhiệm vụ chiếm 25% và chỉ cấp thưởng một lần. Có thể quay lại nhiều chuyến. Đạt 100% nhận danh hiệu và quà riêng.

- **Phú Sĩ** cần ảnh đỉnh núi từ 2 sao, ảnh phản chiếu, tìm đủ 5 vật và sở hữu mô hình núi.
- **Kyoto** cần tìm đủ 8 vật, ảnh Torii từ 2 sao, qua thử thách văn hóa và sưu tầm quà truyền thống.
- **Osaka** cần Takoyaki từ 80 điểm, ảnh Dotonbori, 3 món địa phương và mô hình Takoyaki.

Tem hộ chiếu chỉ cấp khi hoàn thành hoạt động khám phá hợp lệ. Mua vé rồi về ngay không có tem. Hộ chiếu tính trên các điểm đã mở. Xem ngày đầu, số lần ghé, ảnh đẹp nhất, bộ sưu tập và nhiệm vụ tại **Nhật ký**. Lọc ảnh theo nơi, sao và mùa, đánh dấu yêu thích hoặc treo ảnh. Vào **Phòng trọ → Trang trí phòng → Du lịch** để đặt hoặc cất quà. Kỷ niệm không thể bán và không làm tăng cấp phòng.

Hết TP sau hoạt động cuối hoặc chủ động về sẽ mở tổng kết chi phí, hoạt động, nhiệm vụ mới, ảnh, đồ lưu niệm, tem, thành tựu và tiến độ. Phần thưởng được ghi ngay khi đạt. Xem lại tổng kết không cấp lại quà. Có thể gửi bưu thiếp về gia đình và đọc phản hồi trong nhật ký ngay cả khi còn nợ. Bưu thiếp không thay đổi tiền gửi hay điều kiện mở khóa chuyển tiền.

### 9.4. Sự kiện và hướng mở rộng

Các sự kiện hiện có gồm mưa, cửa hàng giảm 20%, hoa anh đào và mây tan. Hai sự kiện sau chỉ xuất hiện ở Phú Sĩ. Giảm giá chỉ xuất hiện khi còn quà để mua. Ảnh chụp trong thời tiết đặc biệt được lưu riêng. Mỗi hoạt động chơi một lần mỗi chuyến. Chỉ mua quà không đủ để đóng tem. Để hoàn thành nhiệm vụ ảnh, cần chọn ảnh đạt ít nhất 1 sao hoặc mức cao hơn ghi tại nhiệm vụ.

Mỗi chuyến có 40% cơ hội gặp tối đa một sự kiện phù hợp với điểm đến. Lưu sự kiện cùng chuyến để tải lại không đổi kết quả. Dùng mùa và thời tiết theo cảnh trước khi có lịch bốn mùa. Khi mở thêm điểm đến, bổ sung mini-game và các thành tựu tương ứng. Tại Hiroshima, tôn trọng lịch sử địa phương, không dùng biến cố đau thương làm thử thách. Máy chủ tính chi phí và phần thưởng cho tài khoản dựa trên kết quả minigame gửi từ trình duyệt.

## 10. Hệ thống Stress

Stress bắt đầu ở **20/100**. Mỗi hành động hợp lệ cập nhật điểm trong khoảng 0–100. Thời gian thực chỉ dùng để đếm chờ. Đứng yên, chuyển màn hình, tải lại trang hoặc thoát game đều không làm tăng Stress. Di chuột hoặc chạm vào thanh Stress để xem hiệu suất và gợi ý phục hồi.

### 10.1. Hiệu suất lao động

| Stress | Trạng thái | Tiền công | Tốc độ căn lực | HP tốn thêm |
| ---: | --- | ---: | ---: | ---: |
| 0–20 | Thoải mái | ×1,05 | ×1,00 | 0 |
| 21–40 | Bình thường | ×1,00 | ×1,00 | 0 |
| 41–60 | Căng thẳng nhẹ | ×0,95 | ×1,10 | 0 |
| 61–80 | Căng thẳng cao | ×0,85 | ×1,20 | 2 |
| 81–99 | Kiệt sức tinh thần | ×0,70 | ×1,35 | 3 |
| 100 | Quá tải | Khóa đào | — | — |

Dùng Stress đầu lượt cho cả tiền công, tốc độ và chi phí sức khỏe. Vùng lực do dụng cụ và xác suất loại củ giữ nguyên. Đủ 100 điểm sẽ khóa lao động cho đến khi Stress **dưới 80**, kể cả sau khi tải lại trang. Các hoạt động khác vẫn mở, nhân vật giữ nguyên tiền, tài sản và tiến trình.

### 10.2. Làm việc, khoản nợ và học tập

- Chỉ đếm lượt đào đã hoàn thành. Lượt 1–5 tăng 1 điểm mỗi lượt, lượt 6–10 tăng 2, lượt 11–20 tăng 3, từ lượt 21 tăng 4. Cộng 1 nếu củ gãy, cộng 2 nếu sức khỏe đầu lượt dưới 20. Ví dụ, lượt thứ 12 bị gãy khi còn 19 HP tăng 6 điểm trước khi tính áp lực nợ.
- Mỗi 10 lượt đào, xét dư nợ chia cho nợ ban đầu. Trên 75% tăng 5, trên 50% đến 75% tăng 4, trên 25% đến 50% tăng 3, trên 0% đến 25% tăng 1. Nợ ban đầu bằng 0 hoặc đã tất toán thì không tăng. Bộ đếm này độc lập và không bị xóa khi nghỉ.
- Ba bài tiếng Nhật mới đầu tiên sau khi nghỉ không gây căng thẳng. Từ bài thứ tư, mỗi bài mới vượt qua kiểm tra cuối bài tăng 1. Mở bài, luyện chữ tự do, trả lời sai hoặc thi lại bài đã đạt không tính.
- Nghỉ ngơi thành công, nghỉ khẩn cấp hoàn tất và kết thúc chuyến đi có khám phá sẽ đặt lại chuỗi đào và học. Ăn, gọi điện, dùng thiết bị, đổi dụng cụ hoặc chuyển mục không đặt lại chuỗi.

### 10.3. Giảm Stress

| Hoạt động | Điểm giảm | Điều kiện |
| --- | --- | --- |
| Nghỉ tại phòng | Đệm cũ 5, đệm cao cấp 7, giường đơn 10, đôi 15, cao cấp 20 | Dùng chung lượt hồi HP, chờ 10 phút |
| Nội thất hỗ trợ | Quạt 1 hoặc điều hòa 3, sofa 3, cây cảnh 2 | Cộng khi nghỉ với đồ đang đặt, quạt và điều hòa không cộng dồn |
| Giải trí | Radio 3, tivi nhỏ 5, tivi lớn 8, bể cá 4, máy chơi game 10, máy tính gaming 15 | Chọn thiết bị sở hữu và đang đặt, tất cả dùng chung thời gian chờ 5 phút |
| Gọi về gia đình | 10 | Miễn phí tại phòng trọ, chờ 10 phút, không yêu cầu thiết bị hoặc hết nợ |
| Ăn tại chợ | Trà xanh, cà phê 2, đồ ngọt và bento 3, ramen 5, bò bít tết và gà quay 7 | Trừ tiền, hồi sức và giảm Stress một lần khi ăn. Món khác chỉ hồi sức |
| Trả nợ | 25% giảm 5, 50% giảm 10, 75% giảm 15, 100% giảm 30 | Mỗi mốc chỉ nhận một lần |
| Gửi về nhà | 50.000 ¥ và 150.000 ¥ giảm 5 mỗi mốc, 300.000 ¥ và 600.000 ¥ giảm 10 mỗi mốc, 1.000.000 ¥ giảm 20, 2.000.000 ¥ giảm 30 | Tính trên tổng đã gửi, chỉ sau khi hết nợ |
| Du lịch | Phú Sĩ 35, Kyoto 30, Osaka 25 | Chuyến đã trả vé và hoàn thành ít nhất một hoạt động khám phá. Mua quà đơn thuần không tính |

Giao dịch vượt nhiều mốc nhận tổng điểm giảm của các mốc mới. Chia nhỏ giao dịch không tạo thêm phần thưởng. Du lịch chỉ giảm một lần khi kết thúc chuyến, thêm 5 điểm nếu lần đầu khám phá 100% địa điểm. Tổng kết ghi Stress lúc khởi hành, mức giảm thực tế và điểm sau chuyến. Các tuyến chưa mở có mức cấu hình sẵn gồm Tokyo 20, Nara và Hiroshima 30, Hokkaido 40, Okinawa 45.

### 10.4. Phục hồi khẩn cấp và bản lưu

Khi thiếu HP để đào hoặc đang quá tải, có thể vào **Phòng trọ → Nghỉ khẩn cấp** miễn phí. Chờ 30 giây rồi xác nhận hoàn tất. Sức khỏe được nâng lên tối thiểu 20 HP. Nếu đang quá tải, Stress hạ xuống tối đa 75. Thao tác này không cấp tiền hoặc đồ và không cần giường. Nhân vật hết cả tiền và sức khỏe vẫn có đường quay lại làm việc.

Bản lưu giữ điểm, trạng thái khóa, ba bộ đếm, các mốc đã xử lý, thời điểm gọi điện, dùng thiết bị và thời hạn nghỉ khẩn cấp. Bản lưu cũ giữ nguyên dữ liệu, bắt đầu với 20 Stress và các bộ đếm mới bằng 0. Mốc tài chính cũ được đánh dấu đã xử lý. Không cộng hồi tố cho chuyến đi đã kết thúc. Sự kiện Stress ngẫu nhiên là phần mở rộng sau.

## 11. Chế độ Thử thách và điều kiện thua

### 11.1. Đồng hồ theo lượt

Khi tạo hành trình, chọn **Tự do** hoặc **Thử thách**. Bản lưu cũ dùng Tự do, giữ nghỉ khẩn cấp và khóa lao động theo mục 10, không thu tiền trọ hay xét thua. Trong Thử thách, các luật dưới đây thay thế quy tắc phục hồi ở 0 HP, 100 Stress và thời hạn nợ của luật gốc. Chọn chế độ một lần cho mỗi hành trình.

- Một tuần có **20 lượt**. Hoàn thành một lần đào hoặc một ca nghề khác tốn 1 lượt. Đi du lịch tốn 2 lượt cho cả chuyến, vẫn có 6 TP riêng. Giữ chỗ khi mua vé, tính lượt khi về kể cả về sớm. Nếu chỉ còn 1 lượt, có thể chọn **Kết tuần sớm** để bỏ lượt còn lại và thanh toán ngay.
- Nghỉ, ăn, học, mua sắm, giao dịch ngân hàng và xem giao diện không tốn lượt. Các hoạt động mới có giá lượt riêng ở mục 13. Không tính thời gian khi thoát game. Trong chuyến đi chỉ được dùng các hoạt động của chuyến.
- Thanh trạng thái hiển thị tuần, lượt còn lại, tiền trọ phải trả, dư nợ và hạn cuối. Mốc tham khảo là **10.000 ¥ tiền gốc mỗi tuần**. Ví dụ, đầu tuần 11 đã trả 75.000 ¥ thì chậm 25.000 ¥ so với kế hoạch, vẫn được tiếp tục chơi.
- Hết lượt, mở **Chốt tuần** sau khi nhận thưởng và xét HP, Stress. Thu 2.000 ¥ tiền trọ mỗi tuần, kể cả tuần đầu. Dùng tiền mặt thanh toán tối đa, chuyển phần thiếu sang tuần sau. Luôn trả phần cũ trước. Không cho số dư âm. Ghi số thực thu vào lịch sử.
- Cuối tuần 50, sau tiền trọ, mở lần thanh toán nợ cuối. Hiển thị số còn thiếu và nút **Trả tối đa**. Chỉ cho trả nợ và xem sổ, không nhận thêm ca. Nếu đủ tiền, yêu cầu tất toán để tiếp tục. Nếu thiếu, báo rõ kết quả trước khi xác nhận kết tuần. Trả hết sớm sẽ gỡ hạn nợ ngay.

### 11.2. Bốn kết cục thua

| Kết cục | Khi nào thua | Cảnh báo và cách tránh |
| --- | --- | --- |
| Kiệt sức | HP về 0 sau hành động | Dưới 20 HP, hiện chi phí thực gồm phụ phí Stress. Gợi ý ăn hoặc nghỉ trước khi nhận ca. |
| Quá tải kéo dài | Stress chạm 100 lần thứ hai trong cùng tuần | Lần đầu khóa lao động như mục 10 và đánh dấu trên thanh Stress. Hạ xuống dưới 80 để làm tiếp. Dấu cảnh báo chỉ xóa khi sang tuần. |
| Mất chỗ ở | Sau khi thu tiền trọ, vẫn còn tiền trọ của tuần trước chưa trả hết | Lần thiếu đầu tiên hiện số cần bù. Cho phép trả bù tại Ngân hàng bất cứ lúc nào trước lần thu kế tiếp. |
| Quá hạn khoản vay | Kết thúc phiên thanh toán tuần 50 mà còn nợ gốc dù chỉ 1 ¥ | Nhắc ở tuần 40, 45 và 50. Trước khi mua vé hoặc đồ đắt tiền, hiện số tiền còn lại sau khi dự trù tiền trọ và mức trả gợi ý. |

**Xử lý ở ngưỡng nguy hiểm.** Không nhận ca nếu HP thấp hơn chi phí. Nếu vừa đủ, hiển thị “Ca này sẽ làm bạn còn 0 HP và kết thúc hành trình” kèm lựa chọn **Về nghỉ** mặc định. Trong Thử thách cho nghỉ khẩn cấp cả khi còn 1–19 HP. Không thể dùng nghỉ khẩn cấp sau khi đã thua. Tiền mặt bằng 0 chưa phải điều kiện thua.

Chỉ tính lần quá tải khi chuyển từ dưới 100 lên 100. Nếu sang tuần khi vẫn quá tải, giữ khóa tới khi dưới 80, không tự tính thêm lần mới. Trước hành động có thể gây lần thứ hai, hiển thị khoảng Stress dự kiến kể cả phạt do sai và áp lực nợ.

Nếu có nhiều nguyên nhân cùng lúc, ưu tiên theo thứ tự trong bảng. Màn hình kết thúc ghi nguyên nhân, hành động cuối, các chỉ số trước và sau, số tiền còn thiếu nếu có và một gợi ý cụ thể. Khóa mọi giao dịch, cho xem lịch sử hoặc **Tạo hành trình mới** ở ô lưu khác. Khi đạt **Hành trình đổi đời**, dừng xét thua và thu trọ từ thời điểm đó, chuyển sang chơi tự do.

## 12. Bảng việc làm

Một ca tương đương một lượt đào. Được đổi nghề giữa hai ca mà không mất phí. Mỗi thẻ việc hiển thị điều kiện mở, ví dụ thao tác, lương thấp nhất và cao nhất theo chỉ số hiện tại. Có thể tập thử miễn phí, không nhận lương hay thay đổi chỉ số.

| Nghề | Kana tối thiểu | Lương cơ sở (¥), K là điểm Kana | HP mất | Stress cộng thêm ngoài chuỗi | Điểm mạnh |
| --- | ---: | ---: | ---: | ---: | --- |
| Đào sen | 0 | 420 + 4 × K | Theo dụng cụ | +1 khi gãy | Có thể kiếm nhiều nhờ củ hiếm, nâng cấp để tiết kiệm sức |
| Bốc vác | 0 | 510 + 5 × K | 13 | +0 | Thu nhập đầu game khá ổn định, tốn sức nhất |
| Nhà máy | 10 | 880 + 7 × K | 7 | +2 | Cân bằng sức và lương, cần tập trung |
| Giao hàng | 20 | 820 + 8 × K | 9 | −1 | Ít căng thẳng, phù hợp khi chuỗi làm việc dài |
| Văn phòng | 46 | 1.050 + 9 × K | 3 | +4 | Tiết kiệm HP, dễ quá tải nếu làm liên tục |

Ở 0 Kana, Stress 21–40 và ca thường, đào sen chất lượng bình thường nhận trung bình **535,50 ¥** theo xác suất các loại củ, so với **510 ¥** khi bốc vác đúng 4/5. Chênh lệch khoảng 5%. Kết quả từng lượt còn tùy lực đào, loại củ và số mục tiêu hoàn thành.

### 12.1. Một ca diễn ra thế nào?

Ở **Bảng việc làm**, chọn **Tập thử** để xem hoạt cảnh và thử cả bốn nghề miễn phí khi chưa đủ Kana. Điều kiện Kana vẫn áp dụng cho ca có lương. Nhấn nút hoặc dùng phím số tương ứng để nhân vật chuyển kiện lên xe, điều khiển băng chuyền, chạy xe giao hàng hoặc bỏ thư vào đúng ngăn. **Bỏ qua hoạt cảnh** đưa nhân vật đến tư thế cuối, giữ nguyên điểm và không tiêu thêm lượt.

Mỗi nghề mới có **5 mục tiêu**, mỗi mục tiêu đạt tính 1 điểm. Cả chuột, cảm ứng và bàn phím đều có thể chọn rồi xác nhận. Hiển thị kết quả đúng sai kèm lý do ngắn.

- **Bốc vác – Xếp xe.** Năm kiện lần lượt hiện kích thước và nhãn. Chọn khoang vừa kích thước, đặt kiện nặng ở tầng dưới, tránh đè hàng dễ vỡ. Mỗi lượt có ít nhất một vị trí hợp lệ. Kiện đặt sai được chuyển sang xe phụ, không chiếm chỗ. Bố trí sẵn phương án gợi ý khi tập.
- **Nhà máy – Kiểm hàng.** So với mẫu đầu ca, kiểm tra 5 sản phẩm chạy qua băng chuyền. Chọn **Đạt** hoặc **Loại** trong 4 giây mỗi sản phẩm dựa vào hình dáng, tem và số linh kiện. Hết giờ tính sai. Dùng ký hiệu kèm màu để phân biệt lỗi.
- **Giao hàng – Chọn đường.** Năm chặng trên bản đồ ô vuông, mỗi chặng có ba tuyến ghi độ dài và đoạn đường đóng. Chọn tuyến ngắn nhất còn đi được. Các tuyến bằng nhau đều được điểm. Sau mỗi chặng tô đường đúng để người chơi học cách đọc bản đồ.
- **Văn phòng – Xử lý thư.** Đọc 5 phiếu có từ khóa Kana đã học và hạn xử lý. Chọn đúng phòng ban theo bảng tra rồi đánh dấu khẩn nếu hạn là hôm nay. Đúng cả hai phần mới tính điểm. Không giới hạn giờ, cho mở bảng tra trong lúc làm.

### 12.2. Tính lương và hao tổn

- Đào sen giữ công thức mục 6. Với bốn nghề mới, đạt 0–1, 2–3, 4 hoặc 5 mục tiêu lần lượt nhận hệ số **0,5 / 0,85 / 1 / 1,2**. Lương bằng lương cơ sở × hệ số kết quả × hệ số Stress đầu ca, làm tròn một lần đến yên. Không quay thêm loại củ.
- Tất cả nghề dùng phụ phí HP ở mục 10.1. Chỉ đào sen dùng tốc độ căn lực. Chuỗi lao động và bộ đếm xét nợ mỗi 10 lượt ở mục 10.2 tính chung mọi nghề. Đổi việc không xóa chuỗi. Cộng phụ phí dưới 20 HP một lần, cộng điều chỉnh nghề trong bảng một lần. Phạt gãy củ chỉ áp dụng cho đào sen.
- Ví dụ, ca nhà máy đầu tiên ở 20 Kana, 70 HP, 30 Stress, đúng 4/5 nhận **1.020 ¥**, còn **63 HP** và **33 Stress** gồm 1 điểm chuỗi và 2 điểm nghề.
- Trước khi bắt đầu có thể hủy miễn phí. Sau khi bắt đầu, lưu đề, tiến độ và chỉ số đầu ca. Thoát rồi vào lại tiếp tục ca đó. **Nộp sớm** tính phần chưa làm là sai và vẫn tốn đủ HP, Stress, lượt. Trong ca không chuyển sang việc khác hoặc mua đồ để thay đổi chỉ số.

## 13. Sinh hoạt và quản lý tiền

### 13.1. Các lựa chọn mới

Các thay đổi dưới đây là giá trị trong game. HP và Stress luôn nằm trong khoảng 0–100. Hiện trước mức thay đổi thực tế, không cho mua dịch vụ khi mọi lợi ích đều đã đạt giới hạn.

| Hoạt động | Tiền | HP | Stress | Giới hạn |
| --- | ---: | ---: | ---: | --- |
| Đi bộ ở công viên | 0 ¥ | −4 | −12 | 1 lượt, cần ít nhất 5 HP |
| Ngủ bù | 0 ¥ | +35 | −18 | 2 lượt, đặt lại chuỗi làm việc và học, độc lập với giường |
| Nấu cơm tại phòng | −600 ¥ | +32 | −4 | 1 lượt, cần tủ lạnh đang đặt, không cộng thêm thưởng chợ |
| Phòng khám | −2.500 ¥ | +70 | −10 | 0 lượt, phù hợp khi cần giữ lượt cuối tuần |
| Tắm suối nóng | −1.200 ¥ | +10 | −20 | 0 lượt, chờ 5 phút giữa hai lần |
| Nhận ca gấp | +25% lương | −4 thêm | +6 thêm | Chọn trước ca, vẫn tốn 1 lượt, cần HP sau ca ít nhất 1 và Stress đầu ca dưới 61 |
| Thưởng đa nghề | +1.000 ¥ | 0 | −3 | Hoàn thành tốt 3 nghề khác nhau trong tuần, nhận một lần khi đạt |

Ca gấp nhân thêm 1,25 trước khi làm tròn. Ca tốt cần ít nhất 4/5 mục tiêu hoặc củ nguyên vẹn trở lên. Trong Tự do, mỗi nhóm 20 lượt đã dùng tính là một tuần cho thưởng đa nghề, không cần chốt tuần. Không tính lượt tập. Đi bộ, ngủ bù và nấu cơm đều phải còn đủ lượt trong Thử thách. Chỉ ngủ bù đặt lại chuỗi trong các hoạt động sinh hoạt mới.

### 13.2. Để người chơi thấy hệ quả

- **Sức khỏe** quyết định ca nào còn làm được. Khi còn 10 HP và Stress 65, bốc vác cần 15 HP, nhà máy cần 9 HP và văn phòng cần 5 HP. Bảng việc làm hiển thị con số đó kể cả khi nghề chưa mở.
- **Stress** làm giảm lương và tăng chi phí hồi phục. Trước khi chọn ca, cho so sánh mức lương cùng kết quả ở Stress hiện tại và sau khi nghỉ. Ví dụ, lương chuẩn 1.000 ¥ còn 700 ¥ ở Stress 85. Sau khi giảm xuống 65, ca tương tự trả 850 ¥.
- **Tiền** có thể đổi lấy thời gian. Còn 2 lượt trước hạn, người chơi có thể ngủ bù miễn phí hoặc chi tiền phục hồi để đi làm. Mỗi giao dịch hiện số dư dự kiến sau khi trừ cả tiền trọ còn thiếu và tiền trọ tuần này. Con số dự kiến có thể âm, số dư thật luôn không âm.
- Ngân hàng bổ sung bộ lọc **Sinh hoạt**, **Tiền trọ**, **Thưởng đa nghề** và tên nghề trên dòng tiền công. Cuối tuần cho xem thu nhập trừ chi phí sinh hoạt, số đã trả nợ và phần còn có thể chi. Không tự động trừ tiền theo kế hoạch gợi ý.

## 14. Một minigame đặc trưng cho mỗi điểm đến

Giữ các hoạt động của ba tuyến ban đầu ở mục 9. Cả tám tuyến đã mở. Mỗi cảnh có một điểm tương tác riêng với tên trò hiển thị trước khi mua vé. Năm tuyến mở rộng có thêm hai góc chụp ảnh, quầy quà và bốn nhiệm vụ về ảnh, quà lưu niệm. Mỗi trò đặc trưng tốn **2 TP, không mất thêm yên, tối đa một lần mỗi chuyến**.

| Điểm đến và trò chơi | Cách chơi | Cách tính điểm trên 100 |
| --- | --- | --- |
| Phú Sĩ · Chèo thuyền trên hồ | Giữ trái hoặc phải để chỉnh hướng thuyền qua 5 cổng. Quan sát mũi tên chỉ dòng nước trước mỗi cổng. | Giữa cổng +20, chạm phao +10, trượt +0 |
| Kyoto · Dệt hoa văn | Xem mẫu vải 4 × 4 trong 8 giây rồi chọn họa tiết để điền 10 ô bị che. Cho xem lại mẫu một lần. | Mỗi ô đúng +10, xem lại trừ 10 trên tổng |
| Osaka · Đêm Dotonbori | Gõ theo nhịp 10 biển đèn sáng dần trên hai làn trái và phải. Vòng sáng báo nhịp kể cả khi tắt âm. | Lệch tối đa 150 ms +10, đến 350 ms +5, còn lại +0. Mỗi nhịp nhận một lần bấm |
| Tokyo · Đổi tuyến ở Shibuya | Xoay các mảnh đường ray trên lưới 4 × 4 để nối ga đầu qua 3 ga trung gian theo thứ tự đến ga cuối. Có 12 lần xoay. | Mỗi ga tiếp theo nối đúng thứ tự +20, đến đích trong 10 lần xoay thêm 20 |
| Nara · Theo dấu hươu | Quan sát 5 chú hươu mang ký hiệu khác nhau đổi vị trí, sau đó chọn chú có ký hiệu được hỏi khi nhãn đã ẩn. Chơi 5 vòng, tăng dần số lần đổi chỗ. | Mỗi vòng đúng +20 |
| Hiroshima · Bưu thiếp Miyajima | Ghép 5 lớp tranh từ xa đến gần, chọn vị trí núi, đảo, mặt biển, cổng và thuyền theo ảnh mẫu. | Mỗi lớp đúng thứ tự +10, đặt đúng vùng +10 |
| Hokkaido · Lăn cầu tuyết | Giữ để lăn, thả trước khi quả cầu vượt vạch. Làm 3 khối theo kích thước mẫu rồi xếp thành người tuyết. | Mỗi khối sai lệch tối đa 10% +30, đến 20% +15, còn lại +0. Xếp đúng thứ tự thêm 10 |
| Okinawa · Âm thanh vỏ sò | Nghe và xem chuỗi vỏ sò sáng lên, bấm lại đúng thứ tự. Năm vòng có độ dài từ 3 đến 7, mỗi vỏ có ký hiệu riêng. | Mỗi chuỗi đúng +20, sai chuyển sang vòng sau |

### 14.1. Phần thưởng và chơi lại

- Giới hạn điểm ở 0–100. Từ 50, 70, 85 điểm nhận lần lượt 1, 2, 3 sao. Chơi hết ván được tính là khám phá dù 0 sao. Bỏ dở mất TP và không tính khám phá. Không mất HP hoặc tăng Stress vì chơi kém.
- Khi về, cộng thêm **2 điểm giảm Stress mỗi sao** của trò đặc trưng vào mức giảm chuyến đi ở mục 10.3. Ví dụ, chuyến Kyoto đạt 2 sao, chưa đủ 100% khám phá, giảm tối đa 34 Stress. Không cấp tiền hoặc điểm Kana.
- Lần đầu đạt 3 sao nhận một nhãn dán hình vật phẩm của trò đó cho hộ chiếu. Lưu kỷ lục theo địa điểm, tách khỏi bốn nhiệm vụ cũ để giữ nguyên tiến độ 100%. Chuyến sau có thể thử phá kỷ lục.
- Khi mở trò, lưu mã lượt chơi, đề và TP đã trừ. Tải lại dùng chính đề đó, không thu thêm TP. Màn Tokyo tạo từ đường đi đã nối sẵn rồi xoay ngược tối đa 10 bước để luôn có lời giải đạt 100. Với trò có nhịp hoặc chuyển động, cho tập trước khi bắt đầu tính điểm.

## 15. Kiểm tra cân bằng và bản lưu

### 15.1. Một tuần mẫu

Giả sử chưa học Kana, làm 16 ca bốc vác đạt 4/5, chia thành 4 nhóm, mỗi nhóm 4 ca rồi đi bộ 1 lượt. Bắt đầu với 80 HP và 20 Stress. Sau mỗi lần đi bộ, ăn một phần gà quay 2.000 ¥ nếu còn nhóm tiếp theo. Không dùng ca gấp, nội thất hay nghỉ miễn phí.

| Nhóm | Stress đầu các ca | Lương nhóm | HP sau đi bộ, trước ăn | Stress sau đi bộ và ăn nếu có |
| --- | --- | ---: | ---: | ---: |
| 1 | 20, 21, 22, 23 | 2.066 ¥ | 24 | 5 |
| 2 | 5, 6, 8, 10 | 2.144 ¥ | 44 | 0 |
| 3 | 0, 2, 9, 12 | 2.144 ¥ | 44 | 0 |
| 4 | 0, 3, 6, 9 | 2.144 ¥ | 44 | 0 |

Tổng lương **8.498 ¥**, trừ 6.000 ¥ tiền ăn và 2.000 ¥ tiền trọ còn **498 ¥** để trả nợ nếu giữ nguyên vốn. Nếu cả 16 ca đạt 5/5, tổng lương là **10.195 ¥**, còn **2.195 ¥** sau cùng các chi phí. Để theo kịp kế hoạch trả nợ 10.000 ¥ mỗi tuần, nên kết hợp nghỉ miễn phí, học Kana và mở thêm nghề.

### 15.2. Thứ tự xử lý và tình huống biên

Lưu chế độ, tuần, lượt, trọ còn thiếu theo tuần, số lần quá tải, nghề đã đạt trong tuần, ca đang làm, kỷ lục du lịch và kết cục cùng bản lưu nhân vật. Mỗi hành động có mã duy nhất. Ghi nhận chi phí, thưởng, chỉ số, bộ đếm và kết quả trong cùng lần cập nhật. Xét HP và quá tải sau toàn bộ thay đổi của hành động, trước khi chốt tuần. Lưu riêng bước chốt tuần để tải lại không thu trọ lần hai.

| Tình huống | Kết quả cần đạt |
| --- | --- |
| 13 HP, Stress 30, bốc vác thường | Cảnh báo về 0 HP. Hủy giữ nguyên mọi chỉ số. Xác nhận và hoàn tất ca thì thua trong Thử thách |
| Quá tải lần đầu, hạ xuống 80 rồi 79 | 80 còn khóa, 79 được làm lại. Chạm 100 lần hai cùng tuần thì thua, kể cả đã tải lại |
| Thiếu trọ 500 ¥ tuần trước, chốt tuần này có 500 ¥ | Trả hết phần cũ, chuyển 2.000 ¥ mới sang tuần sau. Nếu chỉ có 499 ¥ thì thua |
| Tuần 50 còn nợ 1.000 ¥, không nợ trọ cũ, có 3.000 ¥ | Thu trọ xong vẫn trả đủ. Nếu chỉ có 2.999 ¥ thì thiếu 1 ¥ và thua khi xác nhận |
| Đổi nghề ngay trước ca thứ 10 | Vẫn tính áp lực nợ một lần. Không dùng lượt đi bộ để tăng bộ đếm lao động |
| Đi Kyoto ở 2 lượt cuối, tải lại giữa trò rồi về | Một vé, một lần trừ 2 TP cho trò, một lần giảm Stress, trừ 2 lượt và mở chốt tuần |
| Mở bản lưu cũ hoặc tải lại sau kết thúc | Bản cũ không bị truy thu. Bản đã thua giữ nguyên lý do và không tạo thêm thu chi |

## 16. Bảng xếp hạng toàn máy chủ — Thanh phụ trách

**Mục tiêu** — Người chơi mở **Bảng xếp hạng** để xem ai có điểm cao nhất trên toàn máy chủ, mình đứng thứ mấy và điểm đến từ đâu. Thanh phụ trách trọn luồng MongoDB → Express → React, kiểm thử và chuẩn bị demo. Các mục dưới đây là kế hoạch triển khai.

### 16.1. Quy tắc tính điểm đề xuất

Chỉ ghi điểm cho tài khoản đã đăng nhập chơi **Thử thách** và đã dùng ít nhất một lượt. Khách và chế độ Tự do được xem bảng. Mỗi tài khoản có một dòng duy nhất, lấy kỷ lục cao nhất trong tất cả hành trình của tài khoản đó. Hiển thị tên tài khoản `User.name`, dùng `userId` để phân biệt hai người trùng tên. Tên nhân vật `Journey.player.name` có thể khác giữa các bản lưu.

| Thành phần | Dữ liệu từ `Journey.state` | Điểm |
| --- | --- | ---: |
| Tiền đang có | `farm.money` | 1 điểm mỗi 100 ¥ trọn vẹn |
| Số ngày đã qua | `run.week`, `run.left` | 10 điểm mỗi ngày |
| Nợ gốc đã trả | `bank.paid` | 1 điểm mỗi 100 ¥ trọn vẹn |
| Sức khỏe | `farm.health` | 1 điểm mỗi HP |
| Tinh thần | `stress` | 100 − Stress |

Game đang dùng 20 lượt/tuần. Chỉ để xếp hạng, quy đổi một tuần thành 7 ngày theo công thức `ngày = (week - 1) × 7 + floor((20 - left) × 7 / 20)`. Tuần 1 còn 20 lượt là ngày 0. Hết tuần 1 và đầu tuần 2 đều là ngày 7. Kết tuần sớm tính cả tuần khi chuyển tuần. Thời gian ngoài đời và số lần tải trang không cộng ngày.

**Ví dụ kiểm tra** — Tuần 3 còn 10 lượt tương ứng 17 ngày. Với 25.000 ¥, đã trả 40.000 ¥ nợ, 80 HP và 30 Stress, tổng điểm là `250 + 170 + 400 + 80 + 70 = 970`. Trả thêm 1.000 ¥ chuyển 10 điểm từ tiền mặt sang nợ đã trả, giúp người chơi vẫn có động lực trả nợ.

Tính tổng từ **cùng một thời điểm**. Lưu cả các chỉ số lúc lập kỷ lục để người xem đối chiếu. Tiêu tiền, thua hoặc tạo hành trình mới vẫn giữ kỷ lục. Khi bằng điểm, ưu tiên người đạt trước theo giờ máy chủ, rồi theo `userId` tăng dần để thứ tự ổn định.

### 16.2. Checklist triển khai cho Thanh

1. [ ] **Logic điểm** — Viết hàm thuần trong `server/leaderboard.js` nhận trạng thái đã được máy chủ xử lý. Kiểm tra dữ liệu thiếu, số âm và giá trị ngoài phạm vi. Viết test cho ví dụ 970 điểm và mốc chuyển tuần trước khi nối DB.
2. [ ] **MongoDB** — Thêm trường `best` vào schema `Journey` trong `server/models.js`, gồm `score, money, days, paid, health, stress, achievedAt`. Trong `server/journeys.js`, khi xử lý lệnh hợp lệ, chỉ thay `best` nếu điểm cao hơn. Ghi cùng lần cập nhật trạng thái có kiểm tra `revision`. Hai tab gửi cùng phiên bản chỉ được ghi thành công một lần. Với bản lưu cũ đủ điều kiện, chạy tác vụ khởi tạo một lần từ trạng thái hiện có vì không thể suy ra kỷ lục trong quá khứ.
3. [ ] **Truy vấn** — Dùng MongoDB aggregation lọc hành trình có kỷ lục, sắp xếp theo quy tắc trên, lấy dòng tốt nhất mỗi `userId` rồi xếp hạng toàn bộ trước khi phân trang. Tra tên từ `User`. Kiểm tra kế hoạch truy vấn bằng `explain` và thử chỉ mục theo `userId, best.score, best.achievedAt`.
4. [ ] **API** — Gắn `GET /api/leaderboard?page=1&limit=20` trong `server/app.js` trước route 404. Trả `{ items, page, limit, total, me }`. Mỗi dòng gồm `rank, name, score, money, days, paid, health, stress, isMe`. `me` là dòng của tài khoản trong phiên kể cả khi nằm ngoài trang, hoặc `null` với khách và người chưa có điểm. Trả 400 nếu page hoặc limit không phải số nguyên dương hay limit vượt 50. Chỉ trả các trường công khai đã liệt kê. Không nhận điểm hay ID tài khoản do FE gửi lên.
5. [ ] **React** — Thêm nút ở `src/pages/LotusPreview.jsx`, gọi API qua `src/services/api.js`. Tách component bảng riêng. Làm nổi bật top 3 và dòng **Bạn**, có phân trang, nút làm mới và phần giải thích cách tính điểm. Ghi rõ **Tiền lúc lập kỷ lục** để tránh nhầm với số dư hiện tại. Có trạng thái đang tải, bảng trống, lỗi và thử lại.
6. [ ] **Nghiệm thu** — Bổ sung kiểm thử vào `server/integration.mjs`, chạy `npm test`, `npm run test:api`, `npm run lint`, `npm run build`. Bàn giao PR kèm ảnh giao diện, dữ liệu demo giả lập, lệnh chạy và kết quả đo tải.

### 16.3. Tiêu chí nghiệm thu và minh chứng chấm đồ án

| Tiêu chí | Thanh cần kiểm tra hoặc chuẩn bị |
| --- | --- |
| Đầy đủ tính năng | Dùng hai tài khoản trùng tên, một tài khoản có hai bản lưu. Kiểm tra chỉ có hai dòng, đúng hạng khi hòa điểm, kỷ lục còn sau khi khởi động lại BE. Thử khách, Tự do, lỗi 409 và trường hợp người xem ở trang 2. |
| Giao diện và responsive | Giữ phong cách pixel art của game. Ở 360 px dùng thẻ gọn với hạng, tên, điểm và nút mở chi tiết. Ở 768 px và 1440 px dùng bảng khi đủ chỗ. Kiểm tra tên dài, số tiền lớn, không tràn ngang, có nhãn cho top 3 ngoài màu sắc. |
| Chịu tải | Dùng k6 trên môi trường test riêng với 1.000 tài khoản giả lập, mỗi tài khoản có nhiều hành trình. Chạy 10, 50, 100 người dùng đồng thời, mỗi mức 60 giây. Ghi số yêu cầu/giây, độ trễ p95 và tỷ lệ lỗi. Nêu cấu hình máy, số liệu thật và điểm nghẽn. |
| Cân bằng tải | So sánh một tiến trình Express với hai tiến trình dùng chung MongoDB sau Nginx round-robin. Kiểm tra log hai tiến trình đều nhận request, phiên đăng nhập và `me` nhất quán. Nếu thêm cache, chỉ cache dữ liệu công khai, tách phần cá nhân theo phiên. |
| Công nghệ và AI | Thanh demo cách MongoDB `$setWindowFields` và `$documentNumber` tính hạng xuyên trang. Nếu nhóm chọn tích hợp AI, thêm nút **Giải thích điểm của tôi** gọi BE để diễn giải các thành phần điểm và gợi ý hành động trong game. Chỉ gửi chỉ số cần thiết, giữ khóa API ở BE, dùng lời giải thích theo công thức khi AI lỗi. AI không quyết định thứ hạng. |

### 16.4. Kịch bản thuyết trình của nhóm (15 phút)

- **0–5 phút · Tổng quan** — Nhóm giới thiệu mục tiêu game, sơ đồ React → Express → MongoDB và luồng đăng nhập → nhận ca → lưu tiến trình → xem hạng. Thanh chuẩn bị sẵn hai tài khoản có điểm sát nhau để demo đổi hạng trên máy tính và điện thoại.
- **5–10 phút · Đi sâu một tính năng** — Thanh trình bày cách xếp hạng toàn máy chủ. Dùng ví dụ 970 điểm, minh họa chọn một kỷ lục trong nhiều bản lưu, sau đó cho thấy hạng cá nhân vẫn đúng khi chuyển trang. Kết thúc bằng biểu đồ đo tải một và hai tiến trình trên cùng bộ dữ liệu.
- **10–15 phút · Hỏi đáp** — Chuẩn bị giải thích cách xử lý tên trùng, hai tab cùng ghi, việc FE gửi điểm giả và giới hạn của phép đo tải. Phân biệt phần đã demo được với hướng mở rộng.
