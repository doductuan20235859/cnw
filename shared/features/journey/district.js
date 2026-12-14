// Each trail follows the floor from the entrance to a waiting spot.
// The final path leads from that spot to the actual counter, desk or activity.
function scene(number,name,group,button,action,trail,approach,pose='reach',scale=9,facing='front') {
  return { number,name,group,button,action,trail,approach,pose,scale,facing }
}

export const district = {
  room:scene(1,'Phòng trọ','Gần nhà','Nghỉ và trang trí','home',[[42,100],[42,87],[43,71]]),
  alley:scene(11,'Ngõ dân cư','Gần nhà','Chào hàng xóm','greet',[[46,33],[46,38],[48,42],[48,62]]),
  park:scene(7,'Công viên','Gần nhà','Đi bộ','walk',[[50,99],[50,79]]),
  street:scene(3,'Phố chính','Gần nhà','Bảng việc làm','job',[[48,99],[54,85],[55,74],[55,64]],[[48,75],[34,79],[25,83]],'look',6,'back'),
  station:scene(4,'Ga tàu điện','Gần nhà','Lên kế hoạch du lịch','travel',[[57,22],[46,31],[46,45],[46,55]],[[37,55],[27,56]],'check',5.6,'back'),
  store:{...scene(5,'Cửa hàng tiện lợi','Ăn uống','Chọn món','shop',[[80,94],[76,84],[56,84],[49,78]],[[35,70],[24,67],[24,48],[23,43]],'reach',8,'back'),
    meal:{points:[[24,60],[19,66],[16,74]],pose:'eat',facing:'left'}},
  market:scene(12,'Phố mua sắm','Mua sắm','Tìm món ăn','shop',[[3,51],[24,51],[47,51]],[[49,51]],'look',7),
  boutique:{...scene(26,'Tiệm thời trang','Mua sắm','Thử quần áo','boutique',[[50,96],[50,83],[50,66]],[[35,66],[26,60]],'look',11,'left'),
    checkout:[[42,59],[43,45]], mirror:[[62,66],[70,53]]},
  diner:scene(8,'Quán ăn','Ăn uống','Gọi món','shop',[[80,86],[80,73],[68,68],[68,51]],[[57,51],[53,48]],'eat',8),
  supermarket:{...scene(16,'Siêu thị','Ăn uống','Chọn thực phẩm','shop',[[72,92],[72,75],[66,74],[66,57]],[[66,45],[71,43]],'reach',8,'right'),
    meal:{points:[[66,45],[66,63],[65,70]],pose:'snack',facing:'front'}},
  pharmacy:scene(25,'Hiệu thuốc','Sức khỏe','Mua gói hồi phục','pharmacy',[[50,98],[50,82],[50,68]],[[50,57],[50,48]],'reach',9,'back'),
  clinic:scene(9,'Bệnh viện','Sức khỏe','Khám bệnh','clinic',[[86,95],[76,86],[65,82],[65,55]],[[59,52],[35,52],[33,70]],'reach',8,'left'),
  bath:scene(13,'Nhà tắm công cộng','Sức khỏe','Tắm suối nóng','bath',[[80,91],[76,76],[59,74]],[[59,53],[59,39],[53,36]],'relax',8),
  laundry:scene(10,'Tiệm giặt','Sức khỏe','Giặt đồng phục','wash',[[76,89],[76,71],[72,53]],[[71,40],[57,40]],'wash',8,'back'),
  shrine:scene(14,'Đền khu phố','Sức khỏe','Treo thẻ cầu nguyện','wish',[[50,98],[50,81],[50,65]],[[50,55],[50,41]],'pray',7,'back'),
  river:scene(15,'Bờ sông','Sức khỏe','Ngắm dòng sông','river',[[46,96],[46,76],[46,55]],[[40,55],[40,51]],'sit',6.5,'back'),
  karaoke:scene(20,'Phòng karaoke','Sức khỏe','Hát một bài','sing',[[84,89],[76,86],[65,85]],[[59,78],[58,54],[48,50]],'sing',11),
  hall:scene(17,'Hành lang trường','Học tập','Vào lớp','classroom',[[74,86],[73,63],[54,59],[50,43]],[[50,35],[59,34]],'look',9),
  classroom:scene(6,'Lớp tiếng Nhật','Học tập','Ngồi vào bàn học','study',[[46,98],[46,83],[46,66]],[[46,55],[36,55]],'study',8),
  depot:scene(22,'Kho bốc vác','Công việc','Bốc vác và giao hàng','job',[[50,96],[50,81],[50,65]],[[50,55],[50,46],[62,45]],'lift',8),
  factory:scene(2,'Xưởng đóng gói','Công việc','Kiểm tra linh kiện','job',[[35,97],[35,74],[34,57]],[[32,48],[32,39],[38,39]],'check',8,'right'),
  office:scene(23,'Văn phòng công ty','Công việc','Xử lý thư','job',[[50,94],[50,77],[50,60]],[[60,62],[71,60]],'check',8,'back'),
  field:scene(24,'Ruộng sen','Công việc','Đào sen','job',[[51,98],[62,93],[69,89]],[[73,85],[76,80]],'reach',10),
  bank:scene(21,'Ngân hàng','Tài chính','Giao dịch tại quầy','bank',[[50,78],[50,69],[50,60]],[[50,50]],'check',9,'back'),
  admin:scene(18,'Văn phòng hành chính','Tài chính','Kiểm tra ngân sách','budget',[[81,95],[64,90],[55,86]],[[41,85],[41,56],[52,53]],'check',7.5,'back'),
  post:scene(19,'Bưu điện','Tài chính','Gửi bưu thiếp','post',[[76,87],[72,70],[66,60]],[[65,50],[64,45]],'check',9,'back'),
}

export const places = Object.fromEntries(Object.entries(district).map(([id,s])=>[id,s.name]))
export const stands = Object.fromEntries(Object.entries(district).map(([id,s])=>[id,s.trail.at(-1)]))
export const workplaces = { lotus:'field',load:'depot',factory:'factory',delivery:'depot',office:'office' }
export const foodShops = {
  store:[0,3,5,6,12,13,14], diner:[1,2,4,7,8,9,10,11], supermarket:[0,2,3,4,5,6,7,9,12,13,14],
}
export function vendorFor(place,id) {
  return foodShops[place]?.includes(id) ? place :
    Object.keys(foodShops).find(shop=>foodShops[shop].includes(id))
}
export const servicesAt = Object.fromEntries(Object.entries(district)
  .filter(([,s])=>['walk','clinic','pharmacy','bath','wash','wish','river','post','sing','greet'].includes(s.action))
  .map(([id,s])=>[s.action,id]))

const links = {
  alley:['room','park','street','laundry','bath'],
  park:['shrine','river'],
  street:['store','station','market','boutique','clinic','pharmacy','bank','hall'],
  hall:['classroom'], market:['diner','supermarket','karaoke'],
  bank:['admin','post'], station:['depot','office','field'], depot:['factory','post'],
}
const network = Object.fromEntries(Object.keys(district).map(id=>[id,[]]))
for (const [hub,stops] of Object.entries(links)) for (const stop of stops) {
  network[hub].push(stop)
  network[stop].push(hub)
}

export function itinerary(from,to) {
  if (from===to || !Object.hasOwn(network,from) || !Object.hasOwn(network,to)) return []
  const queue=[[from]], visited=new Set([from])
  for (const chain of queue) for (const next of network[chain.at(-1)]) {
    if (visited.has(next)) continue
    const path=[...chain,next]
    if (next===to) return path
    visited.add(next)
    queue.push(path)
  }
  return []
}

// Use the same exits for routing and for the navigation grid.
export const exits = {
  street:[[98,65],[75,65],stands.street],
  market:[[97,51],[75,51],stands.market],
  station:[[61,94],[46,92],[46,74],stands.station],
  alley:[[5,75],[36,75],[43,74],[47,69],stands.alley],
}

function branch(place,neighbor) {
  if (place==='alley') {
    if (neighbor==='park') return [[40,100],[40,82],[41,77],[47,69],stands.alley]
    if (neighbor!=='room') return exits.alley
  }
  if (place==='street' && neighbor!=='alley') return exits.street
  if (place==='market' && neighbor!=='street') return exits.market
  if (place==='station' && neighbor!=='street') return exits.station
  if (place==='park' && neighbor!=='alley') return [[22,43],[20,49],[20,56],[26,64],[36,70],[48,73],stands.park]
  return district[place].trail
}

export function travelPath(from,to) {
  const path=itinerary(from,to)
  return path.map((place,i)=>{
    const incoming=i ? branch(place,path[i-1]) : [stands[place]]
    const outgoing=i===path.length-1 ? [] : branch(place,path[i+1]).slice(0,-1).reverse()
    const points=incoming===district[place].trail && outgoing.length && outgoing[0]===incoming.at(-2)
      ? incoming : [...incoming,...outgoing]
    const end=i===0 || i===path.length-1
    const duration=path.length<=3 ? (end?710:1280) : (end?680:Math.floor(1640/(path.length-2)))
    return {place,points,duration}
  })
}
