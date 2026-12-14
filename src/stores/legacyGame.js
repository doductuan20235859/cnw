import * as engine from '../../shared/engine/gameEngine.js'
import * as api from '../services/api.js'
import { defaultCharacter } from '../../shared/data/characters.js'

// State used by App.jsx and its original /save routes only.
const saveState = (save) => ({
  game: save?.game ?? null,
  saveVersion: { saveId: save?.id ?? null, revision: save?.revision ?? null },
})

export function legacyGame(set,get) {
  let sessionRequest

  async function runRemote(task, refreshOnConflict = false) {
    if (get().busy) return false
    set({ busy: true, error: '' })
    try {
      await task()
      return true
    } catch (error) {
      const conflict = refreshOnConflict && error.response?.status === 409
      if (conflict) {
        try {
          set({ ...saveState(await api.getSave()), error: api.apiError(error) })
          return false
        } catch (refreshError) {
          set({ error: api.apiError(refreshError) })
          return false
        }
      }
      set({ error: api.apiError(error) })
      return false
    } finally {
      set({ busy: false })
    }
  }

  async function attachAccount(user) {
    set({ account: user, guestGame: get().game, ...saveState(null) })
    set(saveState(await api.getSave()))
  }

  function command(remoteCommand, apply, value) {
    const { account, game, saveVersion } = get()
    if (!game) return false
    if (account) {
      return runRemote(async () => set(saveState(await api.submitCommand(remoteCommand, value, saveVersion))), true)
    }
    const updated = apply(game, value)
    if (updated === game) return false
    set({ game: updated })
    return true
  }

  return {
    game: null,
    draft: { ...defaultCharacter },
    profile: null,
    account: null,
    guestGame: null,
    saveVersion: null,
    sessionReady: false,
    busy: false,
    error: '',
    clearError: () => set({ error: '' }),
    initializeSession: () => {
      if (!sessionRequest) {
        sessionRequest = (async () => {
          try {
            const user = await api.getSession()
            if (user) await attachAccount(user)
          } catch (error) {
            if (get().account) set({ error: api.apiError(error) })
          } finally {
            set({ sessionReady: true })
          }
        })()
      }
      return sessionRequest
    },
    authenticate: (credentials, createAccount) => runRemote(async () => {
      const user = await (createAccount ? api.register(credentials) : api.signIn(credentials))
      await attachAccount(user)
    }),
    logout: () => runRemote(async () => {
      await api.signOut()
      set({ account: null, saveVersion: null, game: get().guestGame, guestGame: null })
    }),
    setProfile: (name) => set({ profile: name.trim() }),
    setDraft: (values) => set((state) => ({ draft: { ...state.draft, ...values } })),
    startGame: () => {
      const { account, draft, saveVersion } = get()
      if (account) return runRemote(async () => set(saveState(await api.saveDraft(draft, saveVersion))), true)
      const game = engine.createPlayer(draft)
      if (!game) return false
      set({ game })
      return true
    },
    resetGame: () => {
      const { account, saveVersion } = get()
      if (account) {
        return runRemote(async () => {
          await api.deleteSave(saveVersion)
          set({ ...saveState(null), draft: { ...defaultCharacter } })
        }, true)
      }
      set({ game: null, draft: { ...defaultCharacter } })
      return true
    },
    executeAction: (id) => command('act', engine.executeAction, id),
    useItem: (id) => command('useItem', engine.useItem, id),
    nextTurn: (amount) => command('settle', engine.nextTurn, amount),
    resolveEvent: (index) => command('event', engine.resolveEvent, index),
    payDebt: (amount) => command('payDebt', engine.payDebt, amount),
    remitMoney: (amount) => command('remit', engine.remitMoney, amount),
    endEarly: () => command('endEarly', engine.endEarly),
  }
}
