import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'

export default function GuidePage() {
  return (
    <main className="wrap narrow page">
      <h1>Hướng dẫn chơi</h1>
      <Card className="guide">
        <ol>
          <li><strong>Lập kế hoạch cho tuần.</strong> Bạn có 10 AP để tăng ca, đi học, nghỉ ngơi và làm các việc khác. Mở một địa điểm không tốn AP.</li>
          <li><strong>Theo dõi tài nguyên.</strong> Hoạt động có thể cần đủ AP, tiền, sức khỏe và năng lượng. Thẻ hoạt động cho biết điều kiện đang thiếu.</li>
          <li><strong>Tổng kết tuần.</strong> Bạn nhận lương, thanh toán sinh hoạt phí và chọn mức trả nợ. Nếu có sự kiện, hãy chọn cách xử lý trước khi sang tuần mới.</li>
          <li><strong>Hoàn thành mục tiêu.</strong> Sau 12 tuần, xem những gì bạn tích lũy được và kết thúc tương ứng. Tiến trình được lưu tự động trong trình duyệt.</li>
        </ol>
      </Card>
      <Button to="/menu" variant="secondary">Về menu</Button>
    </main>
  )
}
