import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as engine from '../engine/gameEngine.js'
import * as api from '../services/api.js'
import { defaultCharacter } from '../data/characters.js'
import { gradeLesson, initialStudy, japanesePoints, recordAttempt } from '../features/study/studyProgress.js'
import { initialFarm, harvest, equip, buyFood, foods, roots, tools } from '../features/job/lotusRules.js'
import { byId, changeFurniture, initialHome, restAtHome } from '../features/home/homeRules.js'
import { createBank, makePayment, recordTransaction } from '../features/bank/bankRules.js'

const saveState = (save) => ({
  game: save?.game ?? null,
  saveVersion: { saveId: save?.id ?? null, revision: save?.revision ?? null },
})

export const useGameStore = create(persist((set, get) => {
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

  function applyWalletChange(change, type, description) {
    const { farm, bank } = get()
    if (change.error || (change.farm === farm && !change.home)) return
    if (change.farm && change.farm.money !== farm.money) {
      const ledger = recordTransaction(bank ?? createBank(farm), farm.money, change.farm.money, type, description)
      set({ ...change, bank: ledger })
    } else {
      set(change)
    }
  }

  return {
    game: null,
    study: initialStudy,
    farm: initialFarm,
    home: initialHome,
    bank: null,
    initializeBank: () => {
      const { bank, farm } = get()
      if (!bank) set({ bank: createBank(farm) })
    },
    confirmPayment: ({ type, amount, revision, balance }) => {
      const { bank, farm } = get()
      if (!bank || revision !== bank.transactions.length || balance !== farm.money) {
        return { error: 'Số dư đã thay đổi. Hãy kiểm tra lại giao dịch.' }
      }
      const result = makePayment(bank, farm, type, amount)
      if (result.error) return result
      set({ bank: result.bank, farm: result.farm })
      return result.receipt
    },
    changeFurniture: (id, action) => {
      const { home, farm } = get()
      const result = changeFurniture(home, farm, id, action)
      applyWalletChange(result, 'furniture', byId[id]?.name)
      return result
    },
    restAtHome: () => {
      const { home, farm } = get()
      const result = restAtHome(home, farm, Date.now())
      if (!result.error) set(result)
      return result
    },
    toggleRoomLight: (id) => {
      const { home } = get()
      if (!Object.hasOwn(home.lights, id) || home.equipped[id] !== id) return
      set({ home: { ...home, lights: { ...home.lights, [id]: !home.lights[id] } } })
    },
    digLotus: (force) => {
      const state = get()
      const farm = harvest(state.farm, force, japanesePoints(state.study))
      if (farm === state.farm) return null
      applyWalletChange({ farm }, 'work', roots[farm.last.type].name)
      return farm.last
    },
    equipLotusTool: (id) => applyWalletChange({ farm: equip(get().farm, id) }, 'tool', tools[id]?.name),
    buyLotusFood: (id) => {
      const { farm, home } = get()
      applyWalletChange({ farm: buyFood(farm, id, home) }, 'food', foods[id]?.name)
    },
    openKanaLesson: (lessonId) => set(({ study }) => ({ study: { ...study, recent: lessonId } })),
    recordKanaAnswer: (id, correct) => set(({ study }) => ({ study: recordAttempt(study, id, correct) })),
    rememberKana: (id, remembered) => set(({ study }) => ({ study: { ...study, remembered: { ...study.remembered, [id]: remembered } } })),
    submitKanaExam: (lessonId, answers, mode) => set(({ study }) => ({ study: gradeLesson(study, lessonId, answers, mode) })),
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
}, {
  name: 'xkld-simulator-demo',
  version: 1,
  partialize: ({ account, game, guestGame, draft, profile, study, farm, home, bank }) => ({
    game: account ? guestGame : game, draft, profile, study, farm, home, bank,
  }),
}))

