import { advance, busy, service, services } from './rules.js'

// The answer is checked against the same fixed dialogue on the client and server.
export const conversations = [
  { id:'repeat', place:'depot', title:'Chưa nghe rõ', prompt:'Trưởng ca vừa dặn bạn, nhưng tiếng xe tải quá lớn. Bạn nói gì?',
    choices:[['もう一度お願いします。','Mō ichido onegaishimasu.','Xin nhắc lại một lần nữa.'],
      ['もう大丈夫です。','Mō daijōbu desu.','Bây giờ thì ổn rồi.']],
    correct:0, reply:'“Được chứ. Hàng nặng ở tầng dưới nhé!”' },
  { id:'fragile', place:'depot', title:'Đồ dễ vỡ', prompt:'Bạn muốn nhắc đồng nghiệp rằng trong thùng có đồ dễ vỡ.',
    choices:[['これは軽いです。','Kore wa karui desu.','Cái này nhẹ.'],
      ['これは割れ物です。','Kore wa waremono desu.','Đây là đồ dễ vỡ.']],
    correct:1, reply:'“Cảm ơn nhé, mình sẽ để riêng thùng đó.”' },
  { id:'bag', place:'store', title:'Túi mua hàng', prompt:'Bạn đã mang túi vải. Hãy từ chối túi của cửa hàng.',
    choices:[['袋をください。','Fukuro o kudasai.','Cho tôi xin một cái túi.'],
      ['袋はいりません。','Fukuro wa irimasen.','Tôi không cần túi.']],
    correct:1, reply:'“Vâng, để tôi đặt đồ vào túi của bạn nhé.”' },
  { id:'bento', place:'store', title:'Hộp cơm tối', prompt:'Bạn cần nhờ nhân viên hâm nóng hộp cơm.',
    choices:[['温めてください。','Atatamete kudasai.','Làm ơn hâm nóng giúp tôi.'],
      ['お箸をください。','Ohashi o kudasai.','Cho tôi xin đũa.']],
    correct:0, reply:'“Vâng, bạn đợi một chút nhé.”' },
  { id:'platform', place:'station', title:'Tìm sân ga', prompt:'Bạn muốn hỏi tàu đi Osaka đón khách ở sân ga số mấy.',
    choices:[['大阪までいくらですか。','Ōsaka made ikura desu ka.','Đi Osaka hết bao nhiêu tiền?'],
      ['大阪行きは何番線ですか。','Ōsaka-yuki wa nanbansen desu ka.','Tàu đi Osaka ở sân ga số mấy?']],
    correct:1, reply:'“Sân ga số ba, ngay bên kia cầu thang.”' },
  { id:'lastTrain', place:'station', title:'Chuyến cuối', prompt:'Bạn tan ca muộn. Hãy hỏi giờ tàu cuối cùng.',
    choices:[['終電は何時ですか。','Shūden wa nanji desu ka.','Chuyến tàu cuối lúc mấy giờ?'],
      ['始発は何時ですか。','Shihatsu wa nanji desu ka.','Chuyến tàu đầu lúc mấy giờ?']],
    correct:0, reply:'“Còn mười phút nữa. Bạn vẫn kịp đấy!”' },
]

export const festivals = [
  { title:'Đêm đèn lồng', invite:'Cùng treo đèn trên lối đi nhé. Mình đã dành cho bạn một chiếc màu đỏ.', caption:'Hai đứa treo chiếc đèn cuối cùng khi trời vừa tối.' },
  { title:'Hẹn dưới hoa anh đào', invite:'Gió thổi cánh hoa bay đầy bờ sông. Mình mang theo cơm nắm, ngồi lại một lát nhé?', caption:'Bữa cơm nắm dưới tán hoa, ngay trước khi gió nổi.' },
  { title:'Hội cờ cá chép', invite:'Mấy bạn nhỏ nhờ mình buộc dây cờ cá chép. Bạn giữ một đầu dây giúp mình nhé?', caption:'Đàn cá chép vải no gió trên đường về nhà.' },
]

export const weekendOpen = run => run.left>0 && run.left<=4 && !run.closing && !run.ending
export const weekendChoice = run => run.life?.weekend?.week===run.week ? run.life.weekend.choice : null
export const themeFor = week => (week-1)%festivals.length

// Older saves only prove at least one good shift, even when both sources agree.
export function goodLoads(run) {
  return run.life?.loads ?? Number(run.good.includes('load') || run.firstShift?.result?.score>=4)
}

export function recordLoad(run, patch) {
  const { shift, week, life={} } = run
  if (shift.id!=='load') return patch
  // Freeze legacy credit before settlement: an early 4/5 can enter run.good
  // for the existing multi-job bonus, but cannot count as a complete shift.
  const complete=shift.index===shift.tasks.length-1 && !!shift.feedback
  const next = { ...life, loads:goodLoads(run) }
  if (complete && shift.score>=4) next.loads=Math.min(2,next.loads+1)
  if (complete && shift.rush && weekendOpen(run) && !weekendChoice(run)) next.weekend={ week, choice:'rush' }
  if (next.loads===life.loads && next.weekend===life.weekend) return patch
  return { ...patch, run:{ ...patch.run, life:next } }
}

export function lifeAction(s, action, seq, value) {
  const { run } = s
  if (busy(s) || run.seq!==seq) return
  const { life={}, week, place } = run
  function update(changes) {
    return { run:{ ...run, seq:seq+1, life:{ ...life, ...changes } } }
  }
  if (action==='mentor') {
    if (place!=='depot' || goodLoads(run)<2 || life.mentor || !['labels','weight'].includes(value)) return
    return update({ mentor:value })
  }
  if (action==='festival') {
    if (place!=='river' || value!==week || !weekendOpen(run) || weekendChoice(run)) return
    const theme=themeFor(week)
    // Remember one picture per theme. A visit has exactly the regular river cost,
    // even when stress is already zero or the visit crosses into a new week.
    const photos={ ...life.photos, [theme]:week }
    const {top='basic',bottom='regular'}=run.wardrobe??{}
    const photoOutfits={ ...life.photoOutfits, [theme]:{top,bottom} }
    const patch=s.stress>0 ? service(s,'river').patch : advance(s,{},services.river[4],services.river[0])
    if (!patch) return
    return { ...patch, run:{ ...patch.run, life:{ ...life, photos, photoOutfits, weekend:{week,choice:'river'} } } }
  }
  const scene=conversations.find(c=>c.id===action)
  if (!scene || ![0,1].includes(value)) return
  const seen=life.phrases?.[action]
  if (scene.place!==place && !(place==='classroom' && seen)) return
  const status=scene.correct===value ? 'learned' : 'seen'
  if (seen==='learned' || seen===status) return
  return update({phrases:{ ...life.phrases, [action]:status }})
}
