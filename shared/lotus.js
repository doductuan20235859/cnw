import { dress } from './features/journey/fashion.js'
import { decide } from './features/journey/future.js'
import { lifeAction, recordLoad } from './features/journey/life.js'
import { firstShiftAction, finishFirstShift } from './features/journey/firstShift.js'
import { district } from './features/journey/district.js'
import { duration } from './features/journey/sleep.js'
import { advance, spendMinutes, busy, closeWeek, fresh, jobs, quote, service, settleJob } from './features/journey/rules.js'
import { answer, tasks } from './features/journey/tasks.js'
import { gradeLesson, initialStudy, japanesePoints, recordAttempt } from './features/study/studyProgress.js'
import { initialFarm, harvest, equip, buyFood, foods, tools } from './features/job/lotusRules.js'
import { byId, changeFurniture, initialHome, restAtHome } from './features/home/homeRules.js'
import { createBank, makePayment, recordTransaction } from './features/bank/bankRules.js'
import { initialTravel, travelCommand } from './features/travel/travelRules.js'
import { destinations } from './features/travel/destinations.js'
import {
  afterLesson, afterPayment, afterRest, afterTravel, decreaseStress,
  emergencyRest, familyDialogue, relax, restoreStress,
} from './features/stress/stressRules.js'

export function initialLotus() {
  return {
    run: fresh(),
    study: initialStudy,
    farm: initialFarm,
    ...restoreStress(),
    stressNotice: null,
    home: initialHome,
    bank: createBank(initialFarm),
    travel: initialTravel,
  }
}

export function lotusState({ run, study, farm, home, bank, travel, stress, stressState }) {
  return { run, study, farm, home, bank, travel, stress, stressState }
}

// Guest actions and authenticated server commands share the same game rules.
export function lotusActions(set, get) {
  function applyWalletChange(change, type, description) {
    if (busy(get()) && type !== 'travel') return
    const { farm, bank } = get()
    if (change.error || (change.farm === farm && !change.home)) return
    const apply = patch => type==='travel' ? set(patch) :
      set(spendMinutes(get(),patch,type==='food'?duration.food:duration.shopping,description))
    if (change.farm && change.farm.money !== farm.money) {
      const ledger = recordTransaction(bank ?? createBank(farm), farm.money, change.farm.money, type, description)
      apply({ ...change, bank: ledger })
    } else {
      apply(change)
    }
  }

  function applyChoice(rule) {
    return (action,seq,value)=>{
      const patch=rule(get(),action,seq,value)
      if (!patch) return false
      const timed=rule===dress && action==='buy' ? duration.shopping :
        rule===lifeAction && action!=='festival' ? duration.talk : 0
      set(timed ? spendMinutes(get(),patch,timed,'Sinh hoạt') : patch)
      return true
    }
  }

  const updateStudy = fn => { if (!busy(get())) set(fn) }

  return {
    districtLife: applyChoice(lifeAction),
    fashion: applyChoice(dress),
    future: applyChoice(decide),
    firstShift: (action, seq) => {
      const patch = firstShiftAction(get(), action, seq)
      if (!patch) return false
      const conversation=['work','japanese'].includes(action)
      set(conversation ? spendMinutes(get(),patch,duration.talk,'Trò chuyện với hàng xóm') : patch)
      return true
    },
    arrive: (place, seq) => {
      const s = get()
      if (busy(s) || s.run.seq !== seq || !Object.hasOwn(district,place)) return false
      set({run:{...s.run,place}})
      return true
    },
    journey: (action, seq, data = {}) => {
      const s = get(), { run } = s
      if (run.ending || run.seq !== seq || s.travel.active) return
      if (run.closing) {
        const patch = action === 'next' && closeWeek(s)
        if (patch) set(patch)
        return
      }
      if (run.shift) {
        const shift = run.shift
        if (action === 'submit') {
          const paid = settleJob(s, shift.id, shift.rush, shift.score)
          set(recordLoad(run, finishFirstShift(run, paid)))
          return
        }
        const updated = action === 'answer' ? answer(shift, data.choice, Date.now())
          : action === 'continue' && shift.feedback && shift.index < 4 &&
            { ...shift, index: shift.index+1, feedback: null, deadline: Date.now()+4000 }
        if (updated) set({ run: { ...run, shift: updated, seq: seq+1 } })
        return
      }
      if (action === 'end' && run.challenge) set(advance(s, {}, run.left, 'Kết tuần sớm','skip'))
      if (action === 'service') {
        const { patch } = service(s, data.id)
        if (patch) set(patch)
      }
      if (action === 'start' && data.id !== 'lotus' && Object.hasOwn(jobs,data.id)) {
        const q = quote(s,data.id,data.rush)
        if (q.error || (q.danger && !data.confirmed)) return
        const shift = { id:data.id, rush:data.rush, tasks:tasks(data.id,s.study), score:0, index:0, deadline:Date.now()+4000 }
        set({ run: { ...run, shift, seq:seq+1 } })
      }
    },
    travelAction: (command) => {
      const state = get()
      if (state.run.ending || state.run.shift || state.run.closing ||
        (command.type === 'depart' && state.run.challenge && state.run.left < 2)) return false
      const result = travelCommand(state, command)
      if (!result) return false
      const { description, ...change } = result
      if (change.travel) Object.assign(change, afterTravel(state, change.travel, destinations[state.travel.active?.place]))
      if (state.travel.active && change.travel && !change.travel.active) {
        set(advance(state, change, 2, 'Du lịch','travel'))
        return true
      }
      if (description) applyWalletChange(change, 'travel', description)
      else set(change)
      return true
    },
    confirmPayment: ({ type, amount, revision, balance }) => {
      const { bank, farm } = get()
      const { run, travel } = get()
      if (run.shift || travel.active || run.ending || (run.closing && (type !== 'debt' || run.week !== 50))) return { error: 'Giao dịch bị khóa' }
      if (!bank || revision !== bank.transactions.length || balance !== farm.money) {
        return { error: 'Số dư đã thay đổi. Hãy kiểm tra lại giao dịch.' }
      }
      const result = makePayment(bank, farm, type, amount)
      if (result.error) return result
      const relief = afterPayment(get(), result.bank, type)
      const payment={ bank: result.bank, farm: result.farm, ...relief, run: result.bank.sent >= 2000000 ?
        { ...run, challenge: false, due: 0, strikes: 0 } : run }
      set(run.closing ? payment : spendMinutes(get(),payment,duration.payment,'Giao dịch'))
      return { ...result.receipt, stressRelief: -(relief.stressNotice?.delta ?? 0) }
    },
    changeFurniture: (id, action) => {
      if (busy(get())) return { error: 'Đang bận' }
      const { home, farm } = get()
      const result = changeFurniture(home, farm, id, action)
      applyWalletChange(result, 'furniture', byId[id]?.name)
      return result
    },
    restAtHome: () => {
      const state = get()
      if (busy(state)) return
      const result = restAtHome(state.home, state.farm, Date.now(), state.stress)
      if (!result.error) set(spendMinutes(state,{ ...result, ...afterRest(state) },duration.rest,'Nghỉ ngơi'))
      return result
    },
    relaxAtHome: (id) => {
      const state = get()
      if (busy(state)) return
      const change = relax(state, id, Date.now())
      if (!change) return
      set(spendMinutes(state,change,id==='call'?duration.call:duration.play,'Thư giãn'))
      return { recovered: state.stress - change.stress, dialogue: id === 'call' ? familyDialogue(state) : null }
    },
    emergencyRest: (complete = false) => {
      const state = get()
      if (busy(state)) return
      const change = emergencyRest(state, tools[state.farm.equipped], Date.now(), complete)
      if (!change) return false
      set(complete ? spendMinutes(state,change,30,'Nghỉ khẩn cấp') : change)
      return true
    },
    toggleRoomLight: (id) => {
      if (busy(get())) return
      const { home } = get()
      if (!Object.hasOwn(home.lights, id) || home.equipped[id] !== id) return
      set({ home: { ...home, lights: { ...home.lights, [id]: !home.lights[id] } } })
    },
    digLotus: (force, startingStress, rush = false, confirmed = false, seq) => {
      const state = get()
      const q = quote(state,'lotus',rush)
      if (busy(state) || q.error || (q.danger && !confirmed) || (seq != null && seq !== state.run.seq)) return null
      const status = { ...q.status, pay: q.status.pay * (rush ? 1.25 : 1), extraHp:q.status.extraHp + (rush ? 4 : 0) }
      if (!status.canWork || (startingStress != null && startingStress !== state.stress)) return null
      const farm = harvest(state.farm, force, japanesePoints(state.study), Math.random, status)
      if (farm === state.farm) return null
      if (rush) farm.last = { ...farm.last, rush: true, stressMultiplier:q.status.pay }
      set(settleJob(state,'lotus',rush,['intact','perfect'].includes(farm.last.quality) ? 4 : 0,farm))
      return farm.last
    },
    equipLotusTool: (id) => applyWalletChange({ farm: equip(get().farm, id) }, 'tool', tools[id]?.name),
    buyLotusFood: (id) => {
      const state = get()
      if (busy(state)) return
      const farm = buyFood(state.farm, id, state.home, state.stress)
      if (farm === state.farm) return
      const food = foods[id]
      const relief = decreaseStress(state, food.stressRecovery ?? 0, food.name)
      applyWalletChange({ farm, ...relief }, 'food', food.name)
      return { gained: farm.health - state.farm.health, recovered: state.stress - relief.stress }
    },
    openKanaLesson: (lessonId) => updateStudy(({ study }) => ({ study: { ...study, recent: lessonId } })),
    recordKanaAnswer: (id, correct) => updateStudy(({ study }) => ({ study: recordAttempt(study, id, correct) })),
    rememberKana: (id, remembered) => updateStudy(({ study }) => ({ study: { ...study, remembered: { ...study.remembered, [id]: remembered } } })),
    submitKanaExam: (lessonId, answers, mode) => updateStudy((state) => {
      const study = gradeLesson(state.study, lessonId, answers, mode)
      return spendMinutes(state, { study, ...afterLesson(state, study, lessonId) }, duration.exam, 'Kiểm tra Kana')
    }),
  }
}
