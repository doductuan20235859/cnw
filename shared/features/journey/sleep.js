import { gameTime } from './calendar.js'
import { increaseStress } from '../stress/stressRules.js'

export const duration = {
  meal:30, read:45, rest:60, call:20, play:30, clinic:90, pharmacy:20, bath:60,
  wash:30, wish:15, post:15, food:30, exam:45, shopping:15, greet:5, talk:10, payment:10,
}
export const lateStress=8

export function passesBedtime(run, turns, minutes=0) {
  if (!turns && !minutes) return false
  if (!turns) {
    const t=gameTime(run)
    return t.evening && minutes>=t.remaining
  }
  return turns>=run.left || Math.floor((20-run.left+turns)*7/20)>Math.floor((20-run.left)*7/20)
}

// Resolve bedtime before the normal overload, rent and week-end checks.
export function resolveNight(s, result, turns, kind) {
  const { run }=result
  const old=s.run.sleep??{}
  if (kind==='clinic' || kind==='pharmacy') run.sleep={late:0,ill:false,rested:0}
  if (!passesBedtime(s.run,turns)) return
  if (kind==='skip') {
    if (old.late) run.sleep={...old,late:0}
    return
  }
  if (kind==='sleep' || kind==='night' || kind==='travel') {
    const rested=Math.min(2,(old.rested??0)+1)
    run.sleep={late:0,rested,ill:!!old.ill && rested<2}
    return
  }
  const late=(run.sleep?.late??0)+1
  const ill=!!run.sleep?.ill || late>=2
  run.sleep={late,rested:0,ill}
  const state={...s,...result}
  const penalty=increaseStress(state,lateStress,'Thức quá 23 giờ')
  Object.assign(result,penalty)
  if (penalty.stressNotice) {
    result.stressNotice={...penalty.stressNotice,delta:penalty.stress-s.stress,
      reasons:[...(state.stressNotice===s.stressNotice ? [] : state.stressNotice?.reasons??[]),'Thức quá 23 giờ']}
  }
  // Sleep loss cannot by itself turn a surviving shift into a game over.
  if (ill && state.farm.health>0) result.farm={...state.farm,health:Math.max(1,state.farm.health-8)}
  if (run.receipt && run.receipt!==s.run.receipt) run.receipt={
    ...run.receipt,delta:result.stress-s.stress,hp:s.farm.health-result.farm.health,
  }
}
