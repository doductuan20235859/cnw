import { kanaById } from '../study/data/kana.js'

const pick = n => Math.floor(Math.random()*n)
const shapes = ['◆','●','▲']
export function tasks(id, study) {
  const learned = Object.keys(study.mastered).map(k => kanaById[k]?.symbol).filter(Boolean)
  const keys = learned.length>=6 ? learned : [...'あいうえおか']
  const offset = pick(Math.max(1,keys.length))
  const words = [0,1,2].map(j=>keys[(offset+j)%keys.length]+keys[(offset+j+3)%keys.length])
  const departments = ['Kế toán', 'Nhân sự', 'Kinh doanh']
  return Array.from({length:5}, (_,i) => {
    if (id === 'load') {
      const width = 2+pick(4), heavy = pick(2)
      const correct = pick(3)
      const slots = Array.from({length:3},(_,j)=>{
        const top = j===correct ? !heavy && pick(2) : pick(2)
        const size = j===correct ? width+pick(2) : width+pick(3)-1
        const fragile = j!==correct && pick(2)
        return { top:!!top, fragile:!!fragile, size, name:'ABC'[j]+' · '+(top?'Trên':'Dưới')+' · '+size+' ô'+(fragile?' · có đồ dễ vỡ':''),
          ok:size>=width && !(heavy && top) && !fragile }
      })
      const options = slots.map(s=>s.name)
      return { slots, width, title: '📦 Kiện '+(heavy?'nặng':'nhẹ')+' · '+width+' ô', options,
        valid: slots.map(s=>s.ok), hint:'Tránh đè đồ dễ vỡ. Kiện nặng chỉ ở dưới.' }
    }
    if (id === 'factory') {
      const sample = [shapes[pick(3)], 'Tem '+(1+pick(5)), (2+pick(4))+' vít']
      const part = [...sample], bad = pick(2), index = pick(3)
      if (bad) part[index] = ['■','Tem 9','7 vít'][index]
      return { part, title:'Mẫu  '+sample.join(' · '), detail:'Hàng  '+part.join(' · '),
        options:['Đạt','Loại'], valid:[!bad,!!bad], hint:bad?'Sai '+['hình','tem','số vít'][index]:'Khớp cả ba tiêu chí' }
    }
    if (id === 'delivery') {
      const lengths = [4,6,8].map(n=>n+2*pick(3)), closed = pick(4)
      const min = Math.min(...lengths.filter((_,j)=>j!==closed))
      return { title:'Chặng '+(i+1)+' · Chọn tuyến ngắn nhất', lengths, closed,
        options:lengths.map((n,j)=>'ABC'[j]+' · '+n+' km'+(closed===j?' · Đóng':'')),
        valid:lengths.map((n,j)=>j!==closed && n===min), hint:'Đường mở ngắn nhất dài '+min+' km' }
    }
    const dept = pick(3), urgent = pick(2)
    const options = departments.flatMap(d=>[d,d+' · Khẩn'])
    return { title:'✉ '+words[dept]+' · Hạn '+(urgent?'hôm nay':'ngày mai'),
      detail:departments.map((d,j)=>words[j]+' → '+d).join(' / '), options,
      valid:options.map((_,j)=>j===dept*2+urgent), hint:options[dept*2+urgent] }
  })
}

export function answer(shift, choice, now) {
  const task = shift.tasks[shift.index]
  if (!task || shift.feedback) return
  const late = shift.id === 'factory' && now >= shift.deadline
  if (!late && !task.options[choice]) return
  const ok = !late && task.valid[choice]
  return { ...shift, score: shift.score + Number(ok), choice:late ? -1 : choice, expired:late,
    feedback: (late ? 'Hết giờ' : ok ? 'Đúng' : 'Chưa đúng') + ' · '+task.hint }
}
