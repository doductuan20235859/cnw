import { busy } from './rules.js'

// Old saves have no invitation state. Hiding the pin never erases a conversation.
export function firstShiftAction(s, action, seq) {
  const { run } = s
  if (busy(s) || run.seq !== seq) return
  const story = run.firstShift ?? {}
  const place = run.place ?? 'room'
  let change
  if (story.result) {
    if (place !== 'room' || story.card || !['wall','journal'].includes(action)) return
    change = { card:action }
  } else if (action === 'pin' && !story.pinned) {
    change = { accepted:true, pinned:true }
  } else if (action === 'hide' && story.pinned !== false) {
    change = { pinned:false }
  } else if (place === 'alley' && !story.tip && ['work','japanese'].includes(action)) {
    change = { accepted:true, pinned:true, tip:action }
  } else return
  return { run:{ ...run, seq:seq+1, firstShift:{ ...story, ...change } } }
}

// Store a snapshot alongside the actual payout, before a new week clears the receipt.
export function finishFirstShift(run, patch) {
  const { firstShift, shift, week } = run
  if (!firstShift?.accepted || firstShift.result || shift.id !== 'load' ||
      shift.index !== shift.tasks.length-1 || !shift.feedback) return patch
  const { score, wage } = patch.run.receipt
  return { ...patch, run:{ ...patch.run, firstShift:{
    ...firstShift, pinned:false, result:{ week, score, wage },
  } } }
}
