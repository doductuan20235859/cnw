export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
export const stars = score => score >= 85 ? 3 : score >= 70 ? 2 : score >= 50 ? 1 : 0
export const findStars = (count, total, hints, misses) => count === total ? (hints || misses > 2 ? 2 : 3) : count >= total * .6 ? 1 : 0

// Coordinates use percentages of the landscape. Viewfinder and scene have the same aspect ratio.
export function frameAt(x, y, zoom) {
  const width = 60 / clamp(zoom, .75, 2.5)
  return { x: clamp(x, width/2, 100-width/2), y: clamp(y, width/2, 100-width/2), width }
}
export function ratePhoto(target, frame, phase) {
  const { width, x, y } = frame
  const overlap = (delta, size) => clamp(((width + size)/2 - Math.abs(delta)) / size, 0, 1)
  const coverage = overlap(x - target.x, target.width) * overlap(y - target.y, target.height)
  const distance = Math.hypot(x - target.x, y - target.y)
  const light = .84 + .24 * Math.sin(phase)
  const parts = [
    Math.round(40 * coverage),
    Math.round(25 * clamp(1 - distance / (width * .42), 0, 1)),
    Math.round(15 * clamp(1.25 - 2.6 * Math.abs(60 / width - target.zoom), 0, 1)),
    Math.round(10 * clamp(1.2 - Math.abs(light - 1) * 2.3, 0, 1)),
    Math.round(5 + 5 * Math.sin(phase)),
  ]
  const score = parts.reduce((a, b) => a+b)
  return { score, stars: stars(score), parts, light }
}

export function cakeScore(first, second) {
  if (first >= 8000 || second >= 8000) return 10
  if (first < 3000 || second < 3000) return 0
  const off = Math.max(Math.abs(first - 5000), Math.abs(second - 5000))
  return off <= 1000 ? 100 : off <= 1800 ? 80 : 50
}
export const panScore = cakes => Math.round(cakes.reduce((sum, cake) => sum + cake.score, 0) / 6)

export const objects = [
  ['fan','Quạt giấy'], ['lantern','Đèn lồng'], ['charm','Bùa'], ['flower','Hoa anh đào'],
  ['daruma','Daruma'], ['cat','Mèo may mắn'], ['card','Bưu thiếp'], ['leaf','Lá phong'],
  ['fish','Cá'], ['tea','Trà'], ['hat','Nón'], ['bell','Chuông'],
]
export const positions = {
  fuji: [[16,80],[86,54],[73,80],[26,24],[62,45],[94,70],[38,93],[6,58],[58,85],[30,49],[81,37],[11,17]],
  kyoto: [[9,72],[75,36],[90,66],[21,28],[61,81],[18,90],[45,56],[80,15],[34,41],[76,77],[39,90],[94,44]],
}
export const questions = {
  gate: [
    ['Chào bạn! Chiếc cổng đỏ ngay lối lên đền có tên là gì?', 'とりい', 'Torii', 'Cổng Torii', 'Đèn lồng', 'Quạt giấy'],
    ['Chọn chiếc bùa nhỏ thường mang theo bên người.', 'おまもり', 'Omamori', 'Bùa Omamori', 'Daruma', 'Quạt giấy'],
  ],
  karuta: [
    ['Tìm thẻ hoa anh đào', 'さくら', 'Sakura', 'さくら', 'もみじ', 'ねこ'],
    ['Tìm thẻ con mèo', 'ねこ', 'Neko', 'ねこ', 'いぬ', 'しか'],
    ['Tìm thẻ chiếc quạt', 'せんす', 'Sensu', 'せんす', 'すし', 'そら'],
  ],
  street: [
    ['Tìm đúng món trên biển hiệu nhé!', 'たこやき', 'Takoyaki', 'Takoyaki', 'Sushi', 'Ramen'],
    ['Đến quầy xiên chiên, chọn món để thêm vào sổ ẩm thực.', 'くしかつ', 'Kushikatsu', 'Kushikatsu', 'Yakisoba', 'Mochi'],
  ],
}
export const dishes = {
  fuji: ['ほうとう', 'Hōtō', 'Mì Hōtō', 'Sushi', 'Đậu phụ'],
  kyoto: ['やつはし', 'Yatsuhashi', 'Bánh Yatsuhashi', 'Mì Udon', 'Bánh senbei'],
  osaka: ['おこのみやき', 'Okonomiyaki', 'Bánh Okonomiyaki', 'Cơm nắm', 'Mì Soba'],
}
