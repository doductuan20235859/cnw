import { Phone, Users } from 'lucide-react'
import ActionCard from '../../components/game/ActionCard.jsx'
import ModuleHeading from '../../components/game/ModuleHeading.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import { useGameStore } from '../../stores/gameStore.js'
import { yen } from '../../utils/format.js'

export default function SocialPage() {
  const { finance, ap, phase, uses } = useGameStore((state) => state.game)
  const remit = useGameStore((state) => state.remitMoney)
  const busy = useGameStore((state) => state.busy)
  const disabled = phase !== 'PLAYING' || ap < 1 || Boolean(uses.remittance) || finance.money === 0

  async function send(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (await remit(Number(new FormData(form).get('amount')))) form.reset()
  }

  return (
    <div className="module-page">
      <ModuleHeading icon={Users} title="Xã hội" description="Giữ liên lạc với người thân và kết bạn ở Osaka." />
      <div className="module-grid"><ActionCard id="call" icon={Phone} /><ActionCard id="friends" icon={Users} /></div>
      <Card><h2>Gửi tiền về nhà</h2><p>1 AP · Tối đa một lần mỗi tuần. Bạn đã gửi {yen(finance.remitted)}.</p>
        <form className="inline-form" onSubmit={send}>
          <label>Số tiền (¥)<input type="number" name="amount" min="1" max={finance.money} step="1" required disabled={disabled} /></label>
          <Button type="submit" disabled={busy || disabled}>Gửi tiền</Button>
        </form>
      </Card>
    </div>
  )
}
