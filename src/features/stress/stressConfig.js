export const stressConfig = {
  min: 0, max: 100, initial: 20, unlockBelow: 80,
  levels: [
    { max: 20, name: 'Thoải mái', pay: 1.05, speed: 1, extraHp: 0, color: '#236343' },
    { max: 40, name: 'Bình thường', pay: 1, speed: 1, extraHp: 0, color: '#54913e' },
    { max: 60, name: 'Căng thẳng nhẹ', pay: .95, speed: 1.1, extraHp: 0, color: '#d1a11d' },
    { max: 80, name: 'Căng thẳng cao', pay: .85, speed: 1.2, extraHp: 2, color: '#dc7224' },
    { max: 99, name: 'Kiệt sức tinh thần', pay: .7, speed: 1.35, extraHp: 3, color: '#ce4142' },
    { max: 100, name: 'Quá tải', pay: 0, speed: 0, extraHp: 0, color: '#8b1e2f' },
  ],
  work: [[5, 1], [10, 2], [20, 3], [Infinity, 4]],
  broken: 1, lowHealth: 20, lowHealthCost: 2,
  debtInterval: 10, debtPressure: [[.75, 5], [.5, 4], [.25, 3], [0, 1]],
  debtMilestones: [[25, 5], [50, 10], [75, 15], [100, 30]],
  familyMilestones: [[50000, 5], [150000, 5], [300000, 10], [600000, 10], [1000000, 20], [2000000, 30]],
  freeLessons: 3, studyCost: 1,
  rest: { futon: 5, quilt: 7, single: 10, double: 15, premium: 20, fan: 1, ac: 3, sofa: 3, plant: 2 },
  entertainment: {
    radio: { label: 'Nghe nhạc', recovery: 3 },
    smalltv: { label: 'Xem tivi', recovery: 5 },
    tv: { label: 'Xem chương trình giải trí', recovery: 8 },
    fish: { label: 'Ngắm cá', recovery: 4 },
    console: { label: 'Chơi game', recovery: 10 },
    gaming: { label: 'Giải trí trên máy tính', recovery: 15 },
  },
  callRecovery: 10,
  cooldown: { rest: 600000, call: 600000, entertainment: 300000, emergency: 30000 },
  emergencyHealth: 20, emergencyStress: 75,
  food: { drink: 2, sweet: 3, bento: 3, ramen: 5, special: 7 },
  travel: { tokyo: 20, osaka: 25, kyoto: 30, nara: 30, hiroshima: 30, fuji: 35, hokkaido: 40, okinawa: 45 },
  exploredBonus: 5,
}

export const overloadMessage = 'Bạn đã làm việc quá sức và đang chịu nhiều áp lực. Hãy dành thời gian nghỉ ngơi hoặc thư giãn trước khi tiếp tục công việc.'
