import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { initialLotus, lotusState } from '../../shared/lotus.js'
import { fresh } from '../../shared/features/journey/rules.js'
import { restoreStress } from '../../shared/features/stress/stressRules.js'
import { createBank } from '../../shared/features/bank/bankRules.js'
import { journeyClient, persistedGuest } from './journeyClient.js'
import { legacyGame } from './legacyGame.js'
import { guestStorage, readGuestProfile } from './guestStorage.js'

function guestSlots(set,get) {
  function snapshot(player) {
    return {player,...lotusState(get())}
  }
  return {
    newRun(challenge, previous, player=null) {
      const s=get()
      if (s.cloudUser || s.pending) return false
      const archives = previous ? [...s.archives,snapshot(previous)] : s.archives
      set({...initialLotus(),guestPlayer:player,archives,run:fresh(challenge)})
      return true
    },
    renameGuest(guestPlayer) {
      if (get().cloudUser || get().pending) return false
      set({guestPlayer})
      return true
    },
    resumeRun(index, player) {
      const s=get()
      if (s.cloudUser || s.pending || !s.archives[index]) return
      const {player:restored,...slot}=s.archives[index]
      const archives=s.archives.map((item,i)=>i===index?snapshot(player):item)
      set({...slot,guestPlayer:restored,archives,stressNotice:null})
      return restored
    },
  }
}

export const useGameStore = create(persist((set,get)=>({
  ...legacyGame(set,get),
  ...initialLotus(),
  bank:null,
  archives:[],
  guestPlayer:readGuestProfile(),
  clearStressNotice:()=>set({stressNotice:null}),
  initializeBank:()=>{
    const {bank,farm,cloudUser}=get()
    if (!bank && !cloudUser) set({bank:createBank(farm)})
  },
  ...journeyClient(set,get,guestSlots(set,get)),
}),{
  name:'xkld-simulator-demo',
  version:1,
  storage:guestStorage,
  merge:(saved,current)=>({
    ...current,...saved,guestPlayer:saved?.guestPlayer??current.guestPlayer,
    run:saved?.run??fresh(),archives:saved?.archives??[],...restoreStress(saved),
  }),
  partialize:s=>({
    ...persistedGuest(s),guestPlayer:s.guestPlayer,
    game:s.account?s.guestGame:s.game,draft:s.draft,profile:s.profile,
  }),
}))
