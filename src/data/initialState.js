export const campaign = {
  weeks: 12,
  weeksPerYear: 52,
  actionPoints: 10,
  initialMoney: 50000,
  initialDebt: 160000,
  expenses: [
    { title: 'Nhà ở', amount: 8000 },
    { title: 'Ăn uống cơ bản', amount: 8000 },
    { title: 'Điện, nước, Internet', amount: 3000 },
    { title: 'Đi lại', amount: 2000 },
    { title: 'Nhu yếu phẩm khác', amount: 1000 },
  ],
  storyWeeks: { 2: 'welcome', 5: 'class', 8: 'home', 11: 'contract' },
}

export const jobs = [
  { id: 'mechanic', title: 'Cơ khí', salary: 45000, description: 'Cân bằng thu nhập và cơ hội phát triển tay nghề.' },
  { id: 'construction', title: 'Xây dựng', salary: 50000, description: 'Lương cao hơn, hao thêm 2 sức khỏe mỗi tuần.', weeklyHealth: -2 },
  { id: 'food', title: 'Chế biến thực phẩm', salary: 40000, description: 'Công việc ổn định, giảm 2 căng thẳng cuối tuần.', weeklyStress: -2 },
]

export const goals = [
  { id: 'finance', title: 'Đổi đời', description: 'Hết nợ và tích lũy ít nhất 120.000 ¥.', achieved: ({ finance }) => finance.debt === 0 && finance.money >= 120000, ending: 'Đổi đời thành công' },
  { id: 'study', title: 'Phát triển bản thân', description: 'Đạt ít nhất 50 điểm tiếng Nhật.', achieved: ({ stats }) => stats.language >= 50, ending: 'Một hành trình mới' },
  { id: 'balance', title: 'Cuộc sống cân bằng', description: 'Hết nợ, sức khỏe và hạnh phúc đều đạt ít nhất 75.', achieved: ({ finance, stats }) => finance.debt === 0 && stats.health >= 75 && stats.happiness >= 75, ending: 'Cuộc sống cân bằng' },
]

export const initialStats = {
  health: 90, energy: 100, happiness: 75, stress: 15,
  language: 20, jobSkill: 15, familyRelationship: 80,
}
