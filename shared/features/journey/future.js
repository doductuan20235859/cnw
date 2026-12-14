import { busy } from './rules.js'
import { journeyComplete } from '../bank/bankRules.js'
import { japanesePoints } from '../study/studyProgress.js'
import { gameTime } from './calendar.js'

export const decisions={
  goal:{options:['roots','growth']},
  skill:{place:'classroom',options:['train','manage']},
  family:{place:'room',options:['shop','education']},
  ending:{place:'room',options:['return','stay']},
}

export function decide(s,step,seq,choice) {
  const {run,bank}=s
  if (busy(s) || seq!==run.seq || !Object.hasOwn(decisions,step)) return
  const plan=run.future??{}
  const {place,options}=decisions[step]
  if (plan.ending || plan[step]===choice || !options.includes(choice)) return
  if (place && (run.place??'room')!==place) return
  if (step!=='goal' && !plan.goal) return
  if (step==='ending' && (!plan.skill || !plan.family || !bank || !journeyComplete(bank))) return
  const value=step==='ending' ? {
    route:choice,week:run.week,date:gameTime(run).full,sent:bank.sent,
    kana:japanesePoints(s.study),mentor:run.life?.mentor??null,
  } : choice
  // A voluntary epilogue is a keepsake, separate from the losing run.ending state.
  return {run:{...run,seq:seq+1,future:{...plan,[step]:value}}}
}
