export const actions = {
  overtime: { title: 'Tăng ca', description: 'Nhận thêm thu nhập và tích lũy kinh nghiệm.', ap: 4, money: 12000, minHealth: 30, limit: 2, stats: { energy: -25, health: -5, happiness: -4, stress: 10, jobSkill: 3 } },
  japanese: { title: 'Học tiếng Nhật', description: 'Luyện tiếng Nhật cho công việc và cuộc sống.', ap: 3, money: -4000, limit: 2, stats: { language: 5, energy: -15, stress: 3 } },
  training: { title: 'Học nghề', description: 'Thực hành kỹ năng chuyên môn.', ap: 3, money: -5000, limit: 2, stats: { jobSkill: 5, energy: -15 } },
  rest: { title: 'Nghỉ ngơi', description: 'Dành thời gian hồi phục tại phòng trọ.', ap: 2, limit: 2, stats: { energy: 25, health: 4, stress: -10 } },
  exercise: { title: 'Tập thể dục', description: 'Tập nhẹ để tăng sức khỏe và giảm căng thẳng.', ap: 2, limit: 2, stats: { health: 5, energy: -10, stress: -5 } },
  clinic: { title: 'Đi khám', description: 'Đến phòng khám để hồi phục sức khỏe.', ap: 2, money: -8000, limit: 1, stats: { health: 15 } },
  friends: { title: 'Gặp bạn bè', description: 'Đi ăn và trò chuyện với đồng nghiệp.', ap: 3, money: -5000, limit: 2, stats: { happiness: 15, stress: -5, energy: -5 } },
  call: { title: 'Gọi điện về nhà', description: 'Hỏi thăm gia đình ở Việt Nam.', ap: 1, limit: 1, stats: { familyRelationship: 5, happiness: 3 } },
  ramen: { title: 'Mì ramen', description: 'Dùng để hồi 5 năng lượng.', ap: 1, money: -500, limit: 3, image: '/assets/ramen.png', recovery: { energy: 5 } },
  fruit: { title: 'Bánh trái cây', description: 'Dùng để hồi 3 sức khỏe.', ap: 1, money: -600, limit: 3, image: '/assets/fruit.png', recovery: { health: 3 } },
}
