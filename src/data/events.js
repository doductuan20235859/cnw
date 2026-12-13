const choice = (label, money = 0, stats = {}, remitted = 0) => ({ label, money, stats, remitted })

export const events = {
  welcome: { title: 'Lễ hội khu phố', text: 'Đồng nghiệp rủ bạn ghé lễ hội sau giờ làm. Đây là dịp để làm quen với khu phố mới.', choices: [choice('Tham gia cùng đồng nghiệp', -3000, { happiness: 9, language: 2 }), choice('Về phòng trọ nghỉ', 0, { energy: 10 })] },
  class: { title: 'Lớp học cuối tuần', text: 'Trung tâm cộng đồng mở một buổi luyện hội thoại cho người mới đi làm.', choices: [choice('Đăng ký lớp hội thoại', -2000, { language: 7 }), choice('Mượn tài liệu tự học', 0, { language: 2 })] },
  home: { title: 'Cuộc gọi từ quê nhà', text: 'Gia đình có một khoản chi bất ngờ và hỏi bạn có thể hỗ trợ được bao nhiêu.', choices: [choice('Gửi hỗ trợ 15.000 ¥', -15000, { familyRelationship: 12, happiness: 4 }, 15000), choice('Gọi điện bàn cách xoay sở', 0, { familyRelationship: 3, stress: 4 })] },
  contract: { title: 'Sắp hết chặng thử thách', text: 'Quản lý hẹn bạn nhìn lại những điều đã học được trước khi kết thúc chặng này.', choices: [choice('Xin góp ý về tay nghề', 0, { jobSkill: 5 }), choice('Dành thời gian gọi về nhà', 0, { happiness: 5, familyRelationship: 5 })] },
  bonus: { title: 'Thưởng năng suất', text: 'Tổ của bạn vừa đạt chỉ tiêu và công ty có một khoản thưởng.', choices: [choice('Nhận thưởng', 7000), choice('Nhận thưởng và mời nhóm cà phê', 4500, { happiness: 5 })] },
  cold: { title: 'Cảm lạnh', text: 'Bạn thấy mệt sau vài ngày thời tiết thay đổi.', choices: [choice('Mua đồ chăm sóc sức khỏe', -1500, { health: 4 }), choice('Ở nhà nghỉ thêm', 0, { health: -4, energy: 5 })] },
  tired: { title: 'Cơ thể đang lên tiếng', text: 'Những tuần làm việc căng thẳng khiến bạn khó ngủ.', minStress: 55, choices: [choice('Đi khám và nghỉ', -8000, { health: 12, stress: -18 }), choice('Hủy lịch cá nhân để nghỉ', 0, { stress: -8, happiness: -3 })] },
  birthday: { title: 'Sinh nhật ở quê', text: 'Hôm nay là sinh nhật một người thân.', choices: [choice('Gửi một món quà', -3500, { familyRelationship: 8 }), choice('Gọi video chúc mừng', 0, { familyRelationship: 4 })] },
  friend: { title: 'Gặp một người bạn mới', text: 'Một người hàng xóm mời bạn ăn tối và trò chuyện.', choices: [choice('Góp tiền mua đồ ăn', -2000, { language: 3, happiness: 7 }), choice('Mời bạn ghé nói chuyện', 0, { happiness: 3 })] },
  phone: { title: 'Điện thoại trục trặc', text: 'Điện thoại gặp lỗi sau nhiều năm sử dụng.', choices: [choice('Mang đi sửa', -6000, { stress: -3 }), choice('Mượn tạm máy cũ', 0, { stress: 5 })] },
  machine: { title: 'Thiết bị gặp sự cố', text: 'Một thiết bị ở nơi làm việc bị kẹt vào cuối ca.', choices: [choice('Ở lại học cách xử lý', 0, { jobSkill: 4, energy: -8 }), choice('Bàn giao cho ca sau', 0, { stress: 2 })] },
  market: { title: 'Chợ cuối tuần', text: 'Bạn phát hiện một khu chợ nhỏ gần phòng trọ.', choices: [choice('Ghé chợ mua bữa tối', -1200, { happiness: 5 }), choice('Đi dạo quanh khu phố', 0, { stress: -3 })] },
  exam: { title: 'Bài kiểm tra cuối khóa', text: 'Trung tâm cộng đồng tổ chức một buổi kiểm tra thử.', minLanguage: 35, choices: [choice('Đăng ký kiểm tra thử', -3000, { language: 4 }), choice('Mượn đề về tự luyện', 0, { language: 1 })] },
  conflict: { title: 'Hiểu lầm cuối ca', text: 'Một đồng nghiệp hiểu nhầm lời dặn của bạn trong lúc bàn giao.', choices: [choice('Chủ động trao đổi', 0, { language: 2, stress: 1 }), choice('Nhờ quản lý làm rõ', 0, { stress: 4 })] },
  overtimeOffer: { title: 'Lời mời làm thêm', text: 'Tổ trưởng hỏi bạn có thể hỗ trợ thêm một ca hay không.', choices: [choice('Nhận ca bổ sung', 5500, { energy: -12, health: -3 }), choice('Giữ lịch nghỉ đã định', 0, { stress: -3 })] },
}
