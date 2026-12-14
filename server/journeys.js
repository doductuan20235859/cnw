import { Router } from 'express'
import { avatars } from '../shared/data/characters.js'
import { initialLotus, lotusActions, lotusState } from '../shared/lotus.js'
import { kanaById, lessonById } from '../shared/features/study/data/kana.js'
import { requireAccount } from './auth.js'
import { nextBest } from './leaderboard.js'
import { Journey } from './models.js'

export const journeys = Router()
journeys.use(requireAccount)

const record = value => value != null && typeof value === 'object' && !Array.isArray(value)
const validId = id => typeof id === 'string' && /^[a-f0-9]{24}$/.test(id)
const string = v => typeof v === 'string' && v.length <= 100
const boolean = v => typeof v === 'boolean'
const integer = Number.isSafeInteger
const invalid = res => res.status(400).json({ message:'Yêu cầu không hợp lệ.' })
const stale = res => res.status(409).json({ message:'Bản lưu đã thay đổi ở phiên khác. Hãy tải lại trước khi chơi tiếp.' })
const view = doc => ({ id:String(doc._id), revision:doc.revision, player:doc.player, state:doc.state, updatedAt:doc.updatedAt })

function profile(input) {
  if (!string(input?.name) || !integer(input.age) || input.age < 18 || input.age > 65 ||
      !avatars.some(a=>a.id===input.avatarId)) return
  const name = input.name.trim()
  if (name.length>=2 && name.length<=40) return { name, age:input.age, avatarId:input.avatarId }
}

journeys.get('/', async (req,res)=>{
  const list = await Journey.find({userId:req.user._id})
    .select('player revision updatedAt state.run.week state.run.challenge state.run.ending.reason')
    .sort({updatedAt:-1,_id:-1}).lean()
  res.json({ slots:list.map(doc=>({id:String(doc._id),revision:doc.revision,player:doc.player,
    updatedAt:doc.updatedAt,run:doc.state.run})) })
})

journeys.post('/', async (req,res)=>{
  const player = profile(req.body?.player)
  if (!player || !boolean(req.body.challenge)) return invalid(res)
  const state = initialLotus()
  state.run.challenge=req.body.challenge
  const doc = await Journey.create({userId:req.user._id, player, state:lotusState(state)})
  res.status(201).json({ save:view(doc) })
})

journeys.param('id', (req,res,next,id)=>{
  if(!validId(id)) return invalid(res)
  req.owner = { _id:id, userId:req.user._id }
  next()
})

journeys.get('/:id', async (req,res)=>{
  const doc=await Journey.findOne(req.owner).lean()
  if(!doc) return res.status(404).json({ message:'Không tìm thấy hành trình.' })
  res.json({save:view(doc)})
})

// A conditional write prevents two tabs from spending the same balance.
async function commit(req,res,patch,extra={}) {
  const revision=req.body?.revision
  if(!integer(revision) || revision<1) return invalid(res)
  const doc=await Journey.findOneAndUpdate({...req.owner,revision},
    { $set:patch, $inc:{revision:1} }, {returnDocument:'after',runValidators:true}).lean()
  if(!doc) return stale(res)
  res.json({save:view(doc),...extra})
}

journeys.post('/:id/select', (req,res)=>commit(req,res,{updatedAt:new Date()}))

journeys.put('/:id/player', async (req,res)=>{
  const player=profile(req.body?.player)
  if(!player) return invalid(res)
  return commit(req,res,{player})
})

const choice = args=>args.length===3 && string(args[0]) && integer(args[1]) && string(args[2])
const checks = {
  fashion: choice,
  future: choice,
  districtLife: args=>args.length===3 && string(args[0]) && integer(args[1]) && (integer(args[2]) || string(args[2])),
  firstShift: args=>args.length===2 && string(args[0]) && integer(args[1]),
  arrive: ([place,seq])=>string(place) && integer(seq),
  journey: ([action,seq,data={}])=>['start','answer','continue','submit','service','end','next'].includes(action)
    && integer(seq) && record(data) && (data.id===undefined || string(data.id))
    && (data.rush===undefined || boolean(data.rush)) && (data.confirmed===undefined || boolean(data.confirmed))
    && (action!=='answer' || integer(data.choice)),
  travelAction: ([cmd])=>record(cmd) && string(cmd.type) &&
    ['place','action','id'].every(k=>cmd[k]==null || string(cmd[k])) &&
    (cmd.type!=='depart' || (Array.isArray(cmd.plan) && cmd.plan.every(string))),
  confirmPayment: ([v])=>record(v) && integer(v.amount) && integer(v.revision) && integer(v.balance),
  changeFurniture: ([id,action])=>string(id) && string(action),
  restAtHome: args=>!args.length,
  relaxAtHome: ([id])=>string(id),
  emergencyRest: ([done=false])=>boolean(done),
  toggleRoomLight: ([id])=>string(id),
  digLotus: ([force,stress,rush,confirmed,seq])=>integer(force) && integer(stress) && boolean(rush) && boolean(confirmed) && integer(seq),
  equipLotusTool: ([id])=>integer(id),
  buyLotusFood: ([id])=>integer(id),
  openKanaLesson: ([id])=>string(id) && Object.hasOwn(lessonById,id),
  recordKanaAnswer: ([id,correct])=>string(id) && Object.hasOwn(kanaById,id) && boolean(correct),
  rememberKana: ([id,remembered])=>string(id) && Object.hasOwn(kanaById,id) && boolean(remembered),
  submitKanaExam: ([id,answers,mode='quiz'])=>string(id) && Object.hasOwn(lessonById,id) &&
    ['quiz','write'].includes(mode) && Array.isArray(answers) &&
    answers.every(a=>record(a) && string(a.id) && string(a.direction) && string(a.value)),
}

journeys.post('/:id/commands', async (req,res)=>{
  const { command,args,revision }=req.body ?? {}
  if(!integer(revision) || !string(command) || !Object.hasOwn(checks,command) ||
      !Array.isArray(args) || args.length>5 || !checks[command](args)) return invalid(res)
  const doc=await Journey.findOne({...req.owner,revision}).lean()
  if(!doc) return stale(res)
  let state=doc.state
  const actions=lotusActions(patch=>{
    const change=typeof patch==='function'?patch(state):patch
    state={...state,...change}
  },()=>state)
  const result=actions[command](...args)
  if(state===doc.state) return res.status(422).json({message:result?.error || 'Hành động không phù hợp với trạng thái hiện tại.'})
  const savedState = lotusState(state)
  const patch = { state: savedState }
  const updatedBest = nextBest(doc.best, savedState, new Date(), { wasChallenge: Boolean(doc.state?.run?.challenge) })
  if (updatedBest && updatedBest !== doc.best) patch.best = updatedBest
  return commit(req,res,patch,{result,notice:state.stressNotice})
})
