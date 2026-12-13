export const avatars = [
  { id: 'minh', name: 'Chân dung 1', image: '/assets/minh.png' },
  { id: 'linh', name: 'Chân dung 2', image: '/assets/linh.png' },
]

export const backgrounds = [
  { id: 'manual', name: 'Lao động chân tay', detail: '+10 sức khỏe · −10 tiếng Nhật', stats: { health: 10, language: -10 } },
  { id: 'graduate', name: 'Sinh viên mới tốt nghiệp', detail: '+15 tiếng Nhật · −10 kỹ năng nghề', stats: { language: 15, jobSkill: -10 } },
  { id: 'worker', name: 'Công nhân có kinh nghiệm', detail: '+20 kỹ năng nghề · −5 tiếng Nhật', stats: { jobSkill: 20, language: -5 } },
  { id: 'family', name: 'Trụ cột gia đình', detail: '+50.000 ¥ · +200.000 ¥ nợ · +20 quan hệ gia đình', stats: { familyRelationship: 20 }, money: 50000, debt: 200000 },
]

export const defaultCharacter = { name: '', age: 23, gender: '', avatarId: avatars[0].id, backgroundId: '' }
