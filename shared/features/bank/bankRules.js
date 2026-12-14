import { initialFarm } from '../job/lotusRules.js'

export const bankConfig = {
  initialDebt: 500000,
  quickAmounts: { debt: [1000, 5000, 10000, 50000, 100000], family: [5000, 10000, 50000, 100000] },
}

export const transactionTypes = {
  clothes: 'Thời trang', life: 'Sinh hoạt', rent: 'Tiền trọ', multi: 'Thưởng đa nghề',
  work: 'Tiền công', food: 'Thực phẩm', tool: 'Dụng cụ', furniture: 'Nội thất',
  debt: 'Trả nợ', family: 'Gửi về gia đình', travel: 'Du lịch', bonus: 'Tiền thưởng',
}

export const debtMilestones = [
  { percent: 0, title: 'Khởi đầu nơi đất khách' },
  { percent: 10, title: 'Những đồng tiền đầu tiên' },
  { percent: 25, title: 'Bước tiến đầu tiên' },
  { percent: 50, title: 'Nửa chặng đường', message: 'half' },
  { percent: 75, title: 'Sắp thoát khỏi nợ nần' },
  { percent: 100, title: 'Tự do tài chính', message: 'free' },
]

export const stages = [
  { amount: 0, title: 'Khởi đầu', detail: 'Căn nhà cũ bên đồng lúa.' },
  { amount: 50000, title: 'Bữa cơm đủ đầy', detail: 'Bữa cơm nhà đã thêm nhiều món.' },
  { amount: 150000, title: 'Gia đình ổn định', detail: 'Nhà mình đã sắm được những vật dụng thiết yếu.' },
  { amount: 300000, title: 'Sửa sang nhà cửa', detail: 'Mái ngói mới đã thay cho mái tôn cũ.', message: 'repairs' },
  { amount: 600000, title: 'Cuộc sống sung túc', detail: 'Cả nhà có thêm tiện nghi và xe đi lại.' },
  { amount: 1000000, title: 'Ngôi nhà mới', detail: 'Căn nhà hai tầng đã hoàn thành.', message: 'newHouse' },
  { amount: 2000000, title: 'Hành trình đổi đời', detail: 'Gia đình đã có cuộc sống ổn định lâu dài.' },
]

export const repairStage = stages.findIndex(stage=>stage.message==='repairs')
export const hasRepairs = sent => sent>=stages[repairStage].amount
export const hasNewHouse = sent => sent>=stages.find(stage=>stage.message==='newHouse').amount

export const letters = {
  welcome: 'Mới sang Nhật chắc còn nhiều khó khăn. Con cố gắng giữ gìn sức khỏe nhé, đừng quá lo lắng về khoản nợ.',
  half: 'Con đã trả được một nửa khoản nợ rồi. Cả nhà rất vui và tự hào về con.',
  free: 'Cuối cùng gia đình mình cũng không còn phải lo khoản nợ nữa. Con đã vất vả nhiều rồi.',
  first: 'Bố mẹ nhận được tiền con gửi rồi. Con nhớ giữ lại tiền để chăm sóc bản thân nhé.',
  repairs: 'Nhờ số tiền con gửi về, nhà mình đã có thể sửa lại mái nhà và mua thêm một số đồ dùng.',
  newHouse: 'Ngôi nhà mới của gia đình đã hoàn thành. Cả nhà mong ngày con trở về.',
}

export const lockedMessage = 'Hãy hoàn thành khoản nợ xuất khẩu lao động để mở khóa chức năng gửi tiền về gia đình.'
export const completionMessage = 'Chúc mừng! Sau những ngày tháng làm việc chăm chỉ tại Nhật Bản, bạn đã chính thức thanh toán toàn bộ khoản nợ xuất khẩu lao động. Từ hôm nay, bạn có thể gửi những đồng tiền mình kiếm được về cho gia đình tại Việt Nam.'
export const familyStage = (sent) => stages.findLastIndex((stage) => sent >= stage.amount)
export const journeyComplete = (bank) => bank.debt === 0 && bank.sent >= stages.at(-1).amount

export function createBank(farm) {
  // Older saves contain lifetime wages and the current wallet, but no dated receipts.
  const previousSpending = Math.max(0, initialFarm.money + farm.earnings - farm.money)
  return {
    initialDebt: bankConfig.initialDebt, debt: bankConfig.initialDebt, paid: 0, sent: 0,
    income: farm.earnings, spending: previousSpending, previousSpending,
    milestones: [0], messages: ['welcome'], transactions: [],
  }
}

export function recordTransaction(bank, before, after, type, description) {
  const amount = after - before
  if (amount === 0) return bank
  const entry = { time: Date.now(), type, amount, balance: after, description }
  return {
    ...bank,
    income: bank.income + Math.max(0, amount),
    spending: bank.spending + Math.max(0, -amount),
    transactions: [entry, ...bank.transactions],
  }
}

export function paymentError(bank, balance, type, amount) {
  if (type !== 'debt' && type !== 'family') return 'Loại giao dịch không hợp lệ.'
  if (type === 'family' && bank.debt > 0) return lockedMessage
  if (type === 'debt' && bank.debt === 0) return 'Bạn đã trả hết nợ.'
  if (!Number.isSafeInteger(amount) || amount <= 0) return 'Hãy nhập số yên nguyên lớn hơn 0.'
  if (amount > balance) return 'Số tiền vượt quá số dư hiện tại.'
  if (type === 'debt' && amount > bank.debt) return 'Số tiền vượt quá khoản nợ còn lại.'
  return ''
}

export function makePayment(bank, farm, type, amount) {
  const error = paymentError(bank, farm.money, type, amount)
  if (error) return { error }
  const money = farm.money - amount
  const paying = type === 'debt'
  const description = paying ? 'Thanh toán nợ xuất khẩu lao động' : 'Gửi tiền về Việt Nam'
  const updated = recordTransaction(bank, farm.money, money, type, description)
  const messages = []
  let reached
  if (paying) {
    updated.debt -= amount
    updated.paid += amount
    reached = debtMilestones.filter(({ percent }) =>
      !bank.milestones.includes(percent) && updated.paid * 100 >= bank.initialDebt * percent)
    updated.milestones = [...bank.milestones, ...reached.map((entry) => entry.percent)]
  } else {
    updated.sent += amount
    if (bank.sent === 0) messages.push('first')
    reached = stages.filter((stage) => bank.sent < stage.amount && stage.amount <= updated.sent)
  }
  for (const entry of reached) {
    if (entry.message) messages.push(entry.message)
  }
  updated.messages = [...bank.messages, ...messages]
  return {
    farm: { ...farm, money }, bank: updated,
    receipt: {
      type, amount, messages, titles: reached.map((entry) => entry.title),
      paidOff: paying && updated.debt === 0,
      finished: !journeyComplete(bank) && journeyComplete(updated),
    },
  }
}
