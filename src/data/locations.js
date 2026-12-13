import { Bell, BookOpen, BriefcaseBusiness, HeartPulse, Landmark, LayoutDashboard, ShoppingBasket, Users } from 'lucide-react'

export const navigation = [
  { to: '/game', name: 'Tổng quan', icon: LayoutDashboard },
  { to: '/game/job', name: 'Công việc', icon: BriefcaseBusiness, place: 'Công ty', detail: 'Công việc và tăng ca', tone: 'blue' },
  { to: '/game/finance', name: 'Tài chính', icon: Landmark, place: 'Ngân hàng', detail: 'Số dư, trả nợ và giao dịch', tone: 'mint' },
  { to: '/game/study', name: 'Học tập', icon: BookOpen, place: 'Trường học', detail: 'Tiếng Nhật và kỹ năng nghề', tone: 'purple' },
  { to: '/game/social', name: 'Xã hội', icon: Users, place: 'Khu phố', detail: 'Bạn bè và gia đình', tone: 'pink' },
  { to: '/game/shop', name: 'Cửa hàng', icon: ShoppingBasket, place: 'Siêu thị', detail: 'Mua sắm và túi đồ', tone: 'gold' },
  { to: '/game/health', name: 'Sinh hoạt', icon: HeartPulse, place: 'Phòng trọ', detail: 'Nghỉ ngơi và chăm sóc sức khỏe', tone: 'red' },
  { to: '/game/events', name: 'Sự kiện', icon: Bell },
]

