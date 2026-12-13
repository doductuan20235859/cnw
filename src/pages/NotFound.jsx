import Button from '../components/ui/Button.jsx'

export default function NotFound() {
  return <main className="wrap narrow page"><h1>Không tìm thấy trang</h1><p>Địa chỉ này không thuộc hành trình hiện tại.</p><Button to="/">Về trang chủ</Button></main>
}
