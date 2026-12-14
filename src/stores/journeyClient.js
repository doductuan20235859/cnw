import * as api from '../services/api.js'
import { initialLotus, lotusActions, lotusState } from '../../shared/lotus.js'

// Only guest data may cross the browser persistence boundary.
export function persistedGuest(s) {
  return s.guestSnapshot ?? { ...lotusState(s), archives:s.archives }
}

function current(save) {
  return {
    ...(save?.state ?? initialLotus()),
    cloudPlayer:save?.player ?? null,
    cloudVersion:save ? {id:save.id, revision:save.revision} : null,
    stressNotice:null,
  }
}

export function journeyClient(set,get,local) {
  let boot
  let tail = Promise.resolve()
  let generation = 0

  function fail(error, phase='command') {
    const status=error.response?.status
    const message=api.apiError(error)
    // A failed login is a form error. A failed slot fetch must never
    // expose an empty game as the player's account.
    const blocked=get().syncBlocked || phase==='session' || get().sessionLoading ||
      (!!get().cloudUser && (!status || [401,404,409].includes(status) || status>=500))
    if (blocked) generation++
    set({syncError:message,syncBlocked:blocked,sessionLoading:false,
      expired:blocked && status===401})
    return message
  }

  async function accountAction(fn,phase) {
    if (get().pending) return false
    set({pending:1, syncError:''})
    try {
      await fn()
      return true
    } catch(error) {
      fail(error,phase)
      return false
    } finally {
      set({pending:0,cloudReady:true})
    }
  }

  async function connect(user) {
    const guestSnapshot=persistedGuest(get())
    set({sessionLoading:true,guestSnapshot})
    const slots=await api.listJourneys()
    const save=slots.length ? await api.getJourney(slots[0].id) : null
    set({...current(save),cloudUser:user,archives:slots.slice(1),sessionLoading:false,syncBlocked:false,expired:false})
  }

  function leave() {
    const guest=persistedGuest(get())
    set({...current(null),...guest,guestSnapshot:null,cloudUser:null,syncBlocked:false,sessionLoading:false,expired:false,syncError:''})
  }

  function restoreSession() {
    return accountAction(async()=>{
      const user=await api.getSession()
      if (user) await connect(user)
      else if (get().cloudUser) leave()
      else set({syncBlocked:false,expired:false})
    },'session')
  }

  // Serialize commands, including the last study answer and exam submission.
  function enqueue(command,args) {
    const ticket=generation
    const failure=()=>['changeFurniture','restAtHome','confirmPayment'].includes(command)
      ? {error:get().syncError || 'Chưa lưu được hành động.'} : null
    if(get().sessionLoading || get().syncBlocked || !get().cloudVersion) return Promise.resolve(failure())
    set(s=>({pending:s.pending+1,syncError:''}))
    const send=async()=>{
      try {
        if(ticket!==generation) return failure()
        const {save,result,notice}=await api.play(get().cloudVersion,command,args)
        set({...current(save),stressNotice:notice ?? get().stressNotice})
        return result ?? true
      } catch(error) {
        fail(error)
        return failure()
      } finally {
        set(s=>({pending:s.pending-1}))
      }
    }
    tail=tail.then(send,send)
    return tail
  }

  const guest=lotusActions(set,get)
  const handlers=Object.fromEntries(Object.entries(guest).map(([name,fn])=>[
    name,(...args)=>get().cloudUser ? enqueue(name,args) : fn(...args),
  ]))
  return {
    ...handlers,...local,
    cloudReady:false, cloudUser:null, cloudPlayer:null, cloudVersion:null,
    syncError:'', syncBlocked:false, pending:0, guestSnapshot:null,
    sessionLoading:false, expired:false,
    startCloud:()=>boot ??= restoreSession(),
    retryCloud:restoreSession,
    returnToIntro:()=>{
      if (!get().cloudUser && !get().pending) leave()
    },
    loginCloud:(credentials,register)=>accountAction(async()=>{
      const user=await (register ? api.register : api.signIn)(credentials)
      await connect(user)
    }),
    logoutCloud:()=>accountAction(async()=>{
      await api.signOut()
      leave()
    }),
    saveCloudPlayer:(player,challenge,edit)=>accountAction(async()=>{
      const s=get()
      if (!s.cloudUser || s.syncBlocked || (edit && !s.cloudVersion)) throw new Error('Missing active slot')
      const save=edit ? await api.editPlayer(s.cloudVersion,player) : await api.createJourney(player,challenge)
      const previous=s.cloudVersion && { ...s.cloudVersion,player:s.cloudPlayer,run:s.run }
      set({...current(save),archives:!edit && previous ? [previous,...s.archives] : s.archives})
    }),
    selectCloud:index=>accountAction(async()=>{
      const s=get()
      const save=await api.selectJourney(s.archives[index])
      const old={...s.cloudVersion,player:s.cloudPlayer,run:s.run}
      set({...current(save),archives:s.archives.map((item,i)=>i===index?old:item)})
    }),
  }
}
