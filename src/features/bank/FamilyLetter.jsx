import { hasRepairs, repairStage, stages } from '../../../shared/features/bank/bankRules.js'
import { yen } from '../../../shared/features/job/lotusRules.js'
import './familyLetter.css'

export default function FamilyLetter({ sent }) {
  const unlocked = hasRepairs(sent)
  const target = stages[repairStage].amount
  return <div className="family-letter">
    <strong>Nhà mình qua mùa mưa</strong>
    <div className="family-prints">
      {[repairStage-1,repairStage].map((id,i)=><figure key={id}>
        {i && !unlocked ? <div>?</div> :
          <img src={'/assets/bank/family-'+id+'.png'} alt={stages[id].detail}/>}
        <figcaption>{i?'Sau khi sửa mái':'Trước khi sửa'}</figcaption>
      </figure>)}
    </div>
    {unlocked ? <>
      <p>Con à,</p>
      <p>Đêm qua mưa to lắm. Mẹ tỉnh giấc, theo thói quen lại với tay tìm cái chậu dưới giường. Rồi mẹ nhớ ra mái nhà mình đã lợp ngói mới.</p>
      <p>Bố chụp hai tấm này cho con xem. Cái chậu cũ giờ mẹ đem trồng hành ngoài hiên rồi. Nhớ ăn cơm đúng bữa nhé con!</p>
      <b>Thương con, mẹ</b>
    </> : <>
      <progress aria-label="Tiến độ sửa nhà" value={sent} max={target}/>
      <p>Đã gửi {yen(sent)} / {yen(target)}. Khi đủ tiền sửa mái, gia đình sẽ gửi ảnh và thư về phòng trọ.</p>
    </>}
  </div>
}
