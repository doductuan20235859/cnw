import { ShoppingBasket } from 'lucide-react'
import ActionCard from '../../components/game/ActionCard.jsx'
import ModuleHeading from '../../components/game/ModuleHeading.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import { actions } from '../../../shared/data/actions.js'
import { useGameStore } from '../../stores/gameStore.js'

export default function ShopPage() {
  const { inventory, itemUses, phase } = useGameStore((state) => state.game)
  const consumeItem = useGameStore((state) => state.useItem)
  const busy = useGameStore((state) => state.busy)
  const items = Object.entries(inventory).filter(([, quantity]) => quantity > 0)

  return (
    <div className="module-page">
      <ModuleHeading icon={ShoppingBasket} title="Siêu thị" description="Mua đồ bổ sung để hồi phục trong tuần." />
      <div className="module-grid"><ActionCard id="ramen" /><ActionCard id="fruit" /></div>
      <Card><h2>Túi đồ</h2>
        {items.length ? <ul className="inventory">{items.map(([id, quantity]) => {
          const item = actions[id]
          return <li key={id}>
            <img src={item.image} alt="" /><div><strong>{item.title} ×{quantity}</strong><small>{item.description}</small></div>
            <Button variant="secondary" disabled={busy || phase !== 'PLAYING' || (itemUses[id] ?? 0) >= 2} onClick={() => consumeItem(id)}>Dùng</Button>
          </li>
        })}</ul> : <p>Bạn chưa có vật phẩm.</p>}
        {items.length > 0 && <p>Mỗi loại vật phẩm dùng được tối đa 2 lần mỗi tuần.</p>}
      </Card>
    </div>
  )
}
