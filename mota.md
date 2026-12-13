# XKLĐ Simulator · Mô tả cách chơi và hướng triển khai

Người chơi vào vai một lao động Việt Nam tại Nhật Bản, kiếm tiền bằng nghề đào củ sen. Học tiếng Nhật giúp tăng tiền công. Người chơi cân đối sinh hoạt, đầu tư dụng cụ và phòng trọ, trả khoản nợ xuất khẩu lao động rồi gửi tiền về giúp gia đình tại Việt Nam.

## 1. Bốn chỉ số nhân vật

| Chỉ số | Ý nghĩa | Thay đổi khi |
| --- | --- | --- |
| **Sức khỏe** | Thể trạng của nhân vật, tối đa 100 | Giảm sau mỗi lượt đào. Tăng khi mua đồ ăn hoặc nghỉ tại phòng trọ. |
| **Tiền bạc** | Số tiền đang có, tính bằng yên Nhật | Tăng khi nhận tiền công. Giảm khi mua thực phẩm, dụng cụ, nội thất, đi du lịch, trả nợ hoặc gửi tiền về nhà. |
| **Tiếng Nhật** | Số chữ Kana cơ bản đã thành thạo, tối đa 92 điểm | Mỗi chữ mới được xác nhận thành thạo qua bài kiểm tra cuối bài đóng góp 1 điểm. Trình độ cao hơn cho mức tiền công cao hơn. |
| **Stress** | Mức căng thẳng từ 0 đến 100, càng thấp càng tốt | Tăng khi làm việc, chịu áp lực nợ hoặc học nhiều. Giảm khi nghỉ ngơi, giải trí, ăn một số món, đạt mốc tài chính hoặc hoàn thành chuyến đi hợp lệ. Xem mục 10. |

## 2. Sáu mục chơi

### Công việc — Đào củ sen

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

1. **Đào củ sen** để kiếm tiền. Sức khỏe giảm sau mỗi lượt đào hoàn thành.
2. **Nghỉ tại phòng trọ** khi đến lượt hoặc **đi chợ** để hồi sức ngay bằng đồ ăn.
3. **Học tiếng Nhật và vượt qua bài kiểm tra cuối bài** để thành thạo chữ mới, tăng điểm và nâng mức tiền công.
4. **Nâng cấp phòng trọ** bằng tiền tích lũy. Giường và thiết bị làm mát giúp hồi nhiều sức hơn mỗi lần nghỉ. Tủ lạnh tăng lượng hồi sức từ thực phẩm.
5. **Trả nợ và gửi tiền về nhà.** Sau khi trả hết nợ, tích lũy 2.000.000 ¥ tiền gửi để đạt thành tựu **Hành trình đổi đời**.
6. **Quay lại làm việc.** Lượt đào mới dùng mức tiền công theo trình độ tiếng Nhật vừa đạt.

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
| **Bản lưu** | Zustand lưu `farm`, `study`, `home`, `bank`, `travel`, `stress` và `stressState` trong `localStorage` với khóa `xkld-simulator-demo`. Bản lưu cũ được bổ sung dữ liệu mặc định cho các mục còn thiếu. |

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

Tiền công cơ bản bằng **500 + 10 × số chữ Kana đã thành thạo**. Tiền nhận bằng tiền cơ bản nhân hệ số loại củ, hệ số chất lượng và hệ số Stress lúc bắt đầu lượt, làm tròn một lần đến yên. Ví dụ, 20 điểm tiếng Nhật, củ lớn, lượt hoàn hảo và Stress 30 cho 700 × 1,5 × 1,5 × 1 = **1.575 ¥**.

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

- `src/features/home/homeRules.js` quy định giá, vị trí dùng chung, cấp phòng, mức hồi sức và thời gian chờ.
- `RoomScene.jsx` đặt ảnh nội thất theo vị trí cố định trên nền phòng. `FurnitureShop.jsx` quản lý danh mục và bộ lọc. `HomePage.jsx` xử lý tương tác, thông tin phòng và đồng hồ. Ảnh nằm trong `public/assets/home/`.
- Game Store lưu danh sách sở hữu (`home.owned`), món đang đặt theo vị trí (`home.equipped`), trạng thái đèn (`home.lights`), tổng giá trị (`home.value`), cấp phòng (`home.level`) và thời điểm nghỉ thành công gần nhất (`home.lastRest`). Lượt nghỉ tiếp theo mở sau 600.000 mili giây kể từ mốc này.
- Khi kiểm tra bản lưu, cần đối chiếu số dư và sức khỏe ở cả phòng, chợ và ruộng sen. Thử thay quạt bằng điều hòa, cất tủ lạnh, đổi giường trong lúc chờ và tải lại trang để kiểm tra hiệu ứng của từng món.

## 8. Module Ngân hàng

### 8.1. Mục tiêu và số dư

Vào **Ngân hàng** tại `/game/bank` để xem **Tổng quan**, **Trả nợ**, **Gia đình** và **Lịch sử giao dịch**. Mọi khoản tiền đều là yên ảo trong game. Số dư chung của nhân vật dùng cho cả sinh hoạt, đầu tư, trả nợ và gửi tiền về nhà.

Khoản nợ **500.000 ¥** đại diện cho chi phí học ngoại ngữ, hồ sơ, di chuyển và các khoản chuẩn bị sang Nhật. Người chơi tự chọn lúc trả nợ. Lãi suất và phí bằng 0, thời hạn trả tùy người chơi. Nhân vật nhận trọn tiền công sau mỗi lượt đào.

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

Mỗi chuyến có 40% cơ hội gặp tối đa một sự kiện phù hợp với điểm đến. Lưu sự kiện cùng chuyến để tải lại không đổi kết quả. Dùng mùa và thời tiết theo cảnh trước khi có lịch bốn mùa. Khi mở thêm điểm đến, bổ sung mini-game và các thành tựu tương ứng. Tại Hiroshima, tôn trọng lịch sử địa phương, không dùng biến cố đau thương làm thử thách. Khi chuyển sang lưu tài khoản trực tuyến, máy chủ cần kiểm tra giao dịch và phần thưởng.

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
