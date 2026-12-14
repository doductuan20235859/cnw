export const TP = 6
export const events = {
  sale: 'Ngày hội mua sắm · Quà lưu niệm giảm 20% trong chuyến này.',
  rain: 'Cơn mưa bất chợt · Chụp ảnh dưới mưa để lưu phiên bản đặc biệt.',
  flowers: 'Hoa anh đào nở · Thử chụp đỉnh núi giữa những cánh hoa.',
  clear: 'Mây tan · Mặt hồ rực sáng, hãy thử chụp bóng núi!',
}
export function pickEvent(place, owned, random) {
  if (random() >= .4) return null
  const options = ['rain']
  if (!owned.includes(shopGift(place).id)) options.push('sale')
  if (place.id === 'fuji') options.push('flowers', 'clear')
  return options[Math.floor(random() * options.length)]
}
export const levels = [
  { name: 'Dễ', count: 5, seconds: 0 },
  { name: 'Bình thường', count: 8, seconds: 90 },
  { name: 'Khó', count: 12, seconds: 60 },
]

const activity = (id, name, kind, x, y, price = 0, tp = 2) => ({ id, name, kind, x, y, price, tp })
const photo = (id, name, x, y, width, height, zoom) => ({
  ...activity(id, name, 'photo', x, y), target: { x, y, width, height, zoom },
})
const meal = (name, x, y, price = 1500) => activity('meal', name, 'meal', x, y, price, 1)
const shop = (x, y) => activity('shop', 'Chọn quà lưu niệm', 'shop', x, y, 2000, 1)
const quest = (id, name, target, reward) => ({ id, name, target, reward })

export const places = [
  {
    id: 'fuji', name: 'Núi Phú Sĩ', jp: '富士山', fare: 15000, marker: [62, 60], symbol: 'fuji',
    about: 'Theo lối ven hồ Kawaguchiko, tìm khoảnh khắc mặt nước soi trọn đỉnh tuyết.',
    scene: 0, season: 'Xuân', light: 'Ban mai', title: 'Nhiếp ảnh gia Phú Sĩ', special: 'landscape',
    activities: [
      photo('peak', 'Chụp đỉnh Phú Sĩ', 51, 21, 29, 22, 1.5),
      photo('lake', 'Chụp bóng núi trên hồ', 51, 72, 31, 23, 1.4),
      activity('find', 'Tìm đồ ven hồ', 'find', 17, 66),
      meal('Mì Hōtō', 75, 44, 1000), shop(89, 70),
    ],
    quests: [
      quest('peak', 'Chụp đỉnh núi đạt 2 sao', 2, 'Bưu thiếp đỉnh tuyết'),
      quest('lake', 'Chụp được bóng núi trên hồ', 1, 'Dấu ấn mặt hồ'),
      quest('find', 'Tìm 5 vật ven hồ trong một lượt', 5, 'Dấu ấn ven hồ'),
      quest('gift', 'Sở hữu mô hình núi Phú Sĩ', 1, 'Dấu ấn Phú Sĩ'),
    ],
    letter: 'Hôm nay con được tận mắt nhìn thấy núi Phú Sĩ. Sau này con muốn đưa bố mẹ sang Nhật ngắm hồ Kawaguchiko.',
    reply: 'Thấy con vẫn khỏe mạnh và có những trải nghiệm vui vẻ, bố mẹ cũng yên tâm rồi.',
  },
  {
    id: 'kyoto', name: 'Kyoto', jp: '京都', fare: 25000, marker: [45, 57], symbol: 'torii',
    about: 'Bước qua hàng cổng đỏ Fushimi Inari, dạo phố cổ và ghé một ván bài Karuta.',
    scene: 1, season: 'Thu', light: 'Nắng chiều', title: 'Nhà khám phá văn hóa', special: 'lantern',
    activities: [
      activity('gate', 'Tham quan Fushimi Inari', 'quiz', 54, 66),
      activity('find', 'Tìm đồ phố cổ', 'find', 15, 60),
      photo('torii', 'Chụp cổng Torii', 55, 42, 39, 65, 0.84),
      meal('Bánh Yatsuhashi', 81, 49), shop(92, 78), activity('karuta', 'Chơi Karuta', 'quiz', 32, 76, 500),
    ],
    quests: [
      quest('find', 'Tìm 8 vật phố cổ trong một lượt', 8, 'Quạt giấy Kyoto'),
      quest('torii', 'Chụp cổng Torii đạt 2 sao', 2, 'Dấu ấn cổng đỏ'),
      quest('quiz', 'Qua một thử thách văn hóa', 1, 'Bùa Omamori'),
      quest('gift', 'Sưu tầm quà truyền thống', 1, 'Dấu ấn phố cổ'),
    ],
    letter: 'Con vừa dạo phố cổ Kyoto. Những chiếc đèn lồng làm con nhớ đêm Trung thu ở nhà.',
    reply: 'Bố mẹ vẫn giữ chiếc đèn con làm hồi nhỏ đấy. Nhớ chụp thật nhiều ảnh nhé!',
  },
  {
    id: 'osaka', name: 'Osaka', jp: '大阪', fare: 25000, marker: [37, 71], symbol: 'tako',
    about: 'Đi dọc kênh Dotonbori dưới ánh đèn neon, học cách lật bánh ở một quầy Takoyaki.',
    scene: 2, season: 'Hè', light: 'Đêm neon', title: 'Tín đồ ẩm thực', special: 'platter',
    activities: [
      activity('cook', 'Làm Takoyaki', 'cook', 12, 74, 500),
      activity('street', 'Dạo phố ẩm thực', 'quiz', 37, 43),
      photo('neon', 'Chụp Dotonbori · biển cua', 80, 20, 34, 36, 1.4),
      meal('Bánh Okonomiyaki', 76, 56), shop(53, 62),
    ],
    quests: [
      quest('cook', 'Làm Takoyaki đạt 80 điểm', 80, 'Dấu ấn đầu bếp'),
      quest('neon', 'Chụp biển cua ở Dotonbori', 1, 'Dấu ấn phố đêm'),
      quest('foods', 'Sưu tầm 3 món qua nấu, dạo phố và ăn', 3, 'Dấu ấn ẩm thực'),
      quest('gift', 'Sở hữu mô hình Takoyaki', 1, 'Dấu ấn quầy bánh'),
    ],
    letter: 'Dotonbori về đêm rực rỡ lắm. Con muốn học làm Takoyaki để về nấu cho cả nhà.',
    reply: 'Cả nhà chờ được ăn bánh con làm. Đi chơi vui rồi nhớ nghỉ sớm con nhé!',
  },
  ...[
    ['tokyo', 'Tokyo', '東京', 20000, 76, 53, 'tower', 'Nối tuyến tàu qua Shibuya và chụp tháp Tokyo.'],
    ['nara', 'Nara', '奈良', 22000, 51, 76, 'deer', 'Theo dấu đàn hươu trong công viên.'],
    ['hiroshima', 'Hiroshima', '広島', 40000, 23, 64, 'torii', 'Ngắm cổng Torii ven biển Miyajima và tìm hiểu văn hóa địa phương.'],
    ['hokkaido', 'Hokkaido', '北海道', 60000, 81, 15, 'snow', 'Nặn người tuyết giữa chiều đông.'],
    ['okinawa', 'Okinawa', '沖縄', 80000, 9, 88, 'shell', 'Nghe âm thanh vỏ sò và ngắm hoàng hôn bên biển.'],
  ].map(([id, name, jp, fare, x, y, symbol, about]) => ({ id, name, jp, fare, marker: [x, y], symbol, about })),
]

const specials = {
  fuji:['Chèo thuyền trên hồ','🚣'], kyoto:['Dệt hoa văn','🧵'], osaka:['Đêm Dotonbori','🎵'],
  tokyo:['Đổi tuyến ở Shibuya','🚆'], nara:['Theo dấu hươu','🦌'], hiroshima:['Bưu thiếp Miyajima','⛩️'],
  hokkaido:['Lăn cầu tuyết','⛄'], okinawa:['Âm thanh vỏ sò','🐚'],
}
for (const p of places) {
  if (!p.activities) Object.assign(p,{
    scene:p.symbol, light:'Chiều tà', season:p.id==='hokkaido'?'Đông':'Hè',
    title:'Nhà thám hiểm '+p.name, special:p.id+'-art',
    activities:[photo('view','Chụp biểu tượng '+p.name,50,50,25,50,1),
      photo('sun','Săn ảnh mặt trời',77,24,13,26,1.7),shop(85,80)],
    quests:[quest('view','Ảnh biểu tượng từ 1 sao',1,'Dấu ấn '+p.name),
      quest('sun','Ảnh mặt trời từ 2 sao',2,'Dấu ấn hoàng hôn'),
      quest('gold','Ảnh biểu tượng 3 sao',3,'Góc máy vàng'),
      quest('gift','Mua quà địa phương',1,'Kỷ vật')],
    letter:'Con gửi về nhà một góc '+p.name+' lúc chiều tà.', reply:'Cả nhà đã nhận được bưu thiếp rồi con nhé!',
  })
  const [title,sticker] = specials[p.id]
  p.sticker = sticker
  p.activities.unshift(activity('special',title,'special',27,23))
}
export const destinations = Object.fromEntries(places.map(p => [p.id, p]))
export const available = places.filter(p => p.activities)
export const getActivity = (place, id) => place.activities.find(a => a.id === id)
export const emptyProgress = { visits: 0, first: null, scores: {}, done: [] }
export const progress = (travel, place) => travel.progress[place.id] ?? emptyProgress
export const percent = (travel, place) => place.quests ? Math.round(100 * progress(travel, place).done.length / place.quests.length) : 0
export const stamps = travel => available.filter(p => progress(travel, p).first)
export const date = time => new Date(time).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })

export const gifts = [
  ...places.filter(p=>typeof p.scene==='string').flatMap(p=>[
    [p.id+'-gift',p.id,'Mô hình '+p.name,p.symbol,'shelf','Mua tại '+p.name],
    [p.special,p.id,'Tranh '+p.name,p.symbol,'wall','Khám phá trọn '+p.name],
  ]),
  ['model', 'fuji', 'Mô hình Phú Sĩ', 'fuji', 'shelf', 'Mua tại quầy ven hồ'],
  ['card', 'fuji', 'Bưu thiếp đỉnh tuyết', 'card', 'wall', 'Ảnh đỉnh núi từ 2 sao'],
  ['landscape', 'fuji', 'Tranh bóng núi', 'lake', 'wall', 'Khám phá trọn Phú Sĩ'],
  ['daruma', 'kyoto', 'Daruma cầu may', 'daruma', 'shelf', 'Mua ở phố cổ'],
  ['fan', 'kyoto', 'Quạt giấy Kyoto', 'fan', 'wall', 'Tìm 8 vật trong một lượt'],
  ['charm', 'kyoto', 'Bùa Omamori', 'charm', 'hook', 'Vượt thử thách văn hóa Kyoto'],
  ['lantern', 'kyoto', 'Đèn lồng Kyoto', 'lantern', 'hook', 'Khám phá trọn Kyoto'],
  ['takoyaki', 'osaka', 'Mô hình Takoyaki', 'tako', 'shelf', 'Mua tại quầy Dotonbori'],
  ['platter', 'osaka', 'Đĩa bánh trưng bày', 'plate', 'shelf', 'Khám phá trọn Osaka'],
].map(([id, place, name, icon, slot, source]) => ({ id, place, name, icon, slot, source, price: source.startsWith('Mua') ? 2000 : 0 }))
export const shopGift = place => gifts.find(g => g.place === place.id && g.price)
export const getGift = id => gifts.find(g => g.id === id)
export const slots = { shelf: 'Kệ lưu niệm', hook: 'Móc treo', wall: 'Khung trên tường' }
