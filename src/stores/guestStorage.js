import { avatars } from '../../shared/data/characters.js'

// Old builds kept the player in a second key. New saves write profile and
// progress together so a failed write cannot mix two characters.
export function readGuestProfile() {
  try {
    const player=JSON.parse(window.localStorage.getItem('xkld-lotus-player'))
    if (typeof player?.name==='string' && player.name.trim().length>=2 &&
        Number.isInteger(player.age) && player.age>=18 && player.age<=65 &&
        avatars.some(a=>a.id===player.avatarId)) return player
  } catch {
    // An absent guest profile does not prevent account login.
  }
  return null
}

const listeners=new Set()
let error='', unreadable=false, previous
function report(message) {
  if (error===message) return
  error=message
  for (const listener of listeners) listener()
}
export const storageError=()=>error
export function watchStorage(listener) {
  listeners.add(listener)
  return ()=>listeners.delete(listener)
}

export const guestStorage={
  getItem(key) {
    try {
      previous=window.localStorage.getItem(key)
      if (previous==null) return null
      const saved=JSON.parse(previous)
      if (saved && (saved.version!==1 || !saved.state?.farm)) {
        throw new Error('Unknown save')
      }
      return saved
    } catch {
      unreadable=true
      report('Không đọc được bản khách. Dữ liệu cũ được giữ nguyên. Thay đổi mới chỉ có trong tab này.')
      return null
    }
  },
  setItem(key,value) {
    if (unreadable) return
    try {
      const raw=JSON.stringify(value)
      if (raw!==previous) window.localStorage.setItem(key,raw)
      previous=raw
      report('')
    } catch {
      report('Chưa lưu được bản khách. Kiểm tra quyền lưu và dung lượng trình duyệt trước khi đóng tab.')
    }
  },
  removeItem(key) {
    window.localStorage.removeItem(key)
    previous=null
  },
}
