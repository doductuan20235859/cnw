import { Plane } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Brand() {
  return (
    <Link className="brand" to="/" aria-label="XKLĐ Simulator, trang chủ">
      <span className="brand-mark"><Plane size={21} strokeWidth={2.4} /></span>
      <span>XKLĐ <strong>Simulator</strong></span>
    </Link>
  )
}
