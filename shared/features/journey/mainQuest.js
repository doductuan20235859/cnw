import { bankConfig, stages, journeyComplete } from '../bank/bankRules.js'
import { yen } from '../job/lotusRules.js'

// Read each slot's existing story, wage and transfer records. There is no
// second quest counter to synchronize, replay or migrate on an old save.
export function mainQuest({run,bank}) {
  const {firstShift:shift={},future:plan={}}=run
  const paid=bankConfig.initialDebt-bank.debt
  const nextStage=stages.find(stage=>stage.amount>bank.sent) ?? stages.at(-1)
  const goal=stages.at(-1).amount
  const chapters=[]
  function add(id,title,done,detail,action,button,progress) {
    chapters.push({id,title,done:!!done,detail,action,button,progress})
  }
  add('neighbor','Lời nhắn phòng bên',shift.tip || shift.result,
    'Gặp người hàng xóm ở đầu ngõ. Hỏi cách xếp hàng hoặc học một câu tiếng Nhật để dùng ở kho.',
    'neighbor','Gặp hàng xóm')
  add('shift','Tiền công đầu tiên',shift.result,
    'Nhận ca bốc vác ở kho Osaka. Trả lời đủ 5 câu rồi nhận lương. Ca tập thử không tính.',
    'shift','Đến kho bốc vác')
  add('card','Một góc của riêng mình',shift.card,
    'Mang thẻ ca đầu tiên về phòng. Ghim thẻ lên tường hoặc giữ trong nhật ký.',
    'card','Về phòng nhận thẻ')
  add('goal','Lý do đến Nhật',plan.goal,
    'Chọn điều bạn muốn ưu tiên trong những năm ở Osaka. Bạn có thể thay đổi dự định trước đoạn kết.',
    'plan','Chọn mục tiêu')
  add('skill','Buổi định hướng',plan.skill,
    'Đến lớp tiếng Nhật. Chọn học cách đào tạo đồng nghiệp hoặc quản lý đơn hàng.',
    'class','Đến lớp định hướng')
  add('family','Một lời hẹn với nhà',plan.family,
    'Trở về phòng và quyết định cùng gia đình mở tiệm hay dành tiền cho việc học.',
    'home','Bàn chuyện với gia đình')
  add('firstPayment','Khoản trả đầu tiên',paid>0,
    'Tới ngân hàng và trả một phần khoản vay. Giữ lại tiền ăn và tiền trọ cho tuần này.',
    'bank','Đến ngân hàng')
  add('debt','Ngày hết nợ',bank.debt===0,
    'Nhận ca, tích lũy tiền công và trả hết khoản vay. Còn nợ '+yen(bank.debt)+'.',
    'bank','Trả nợ tại ngân hàng',{value:paid,max:bankConfig.initialDebt})
  add('transfer','Lá thư từ quê nhà',bank.sent>0,
    'Sau khi trả hết nợ, gửi khoản tiền đầu tiên về gia đình tại quầy ngân hàng.',
    'bank','Gửi tiền về nhà')
  add('homeFund','Ngôi nhà trong mơ',journeyComplete(bank),
    'Gửi tổng cộng '+yen(goal)+' về nhà. Mốc tiếp theo là “'+nextStage.title+'” ở '+yen(nextStage.amount)+'.',
    'bank','Đến ngân hàng',{value:bank.sent,max:goal})
  add('ending','Ngã rẽ tại Osaka',plan.ending,
    'Về phòng, xem trước hai hướng đi rồi xác nhận một kết cục. Bạn vẫn có thể chơi tiếp sau đó.',
    'home','Chọn kết cục')
  const active=chapters.find(c=>!c.done)
  return {chapters,active,completed:chapters.filter(c=>c.done).length}
}
