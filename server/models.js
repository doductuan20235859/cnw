import mongoose from 'mongoose'

const { Schema, model } = mongoose

const user = new Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  passwordHash: { type: String, required: true, select: false },
}, { timestamps: true })

const session = new Schema({
  digest: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  expiresAt: { type: Date, required: true, expires: 0 },
})

const gameSave = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true, unique: true, ref: 'User' },
  revision: { type: Number, required: true, default: 1 },
  game: { type: Schema.Types.Mixed, required: true },
}, { timestamps: true })

const bestRecord = new Schema({
  score: { type: Number, required: true, min: 0 },
  money: { type: Number, required: true, min: 0 },
  days: { type: Number, required: true, min: 0 },
  paid: { type: Number, required: true, min: 0 },
  health: { type: Number, required: true, min: 0, max: 100 },
  stress: { type: Number, required: true, min: 0, max: 100 },
  achievedAt: { type: Date, required: true },
}, { _id: false })

const journey = new Schema({
  userId: { type:Schema.Types.ObjectId, required:true, ref:'User' },
  revision: { type:Number, default:1, required:true },
  player: {
    name: {type:String, required:true, maxlength:40},
    age: {type:Number, required:true, min:18, max:65},
    avatarId: {type:String, required:true},
  },
  state: { type:Schema.Types.Mixed, required:true },
  best: { type: bestRecord, default: null },
}, {timestamps:true, minimize:false})
journey.index({userId:1,updatedAt:-1,_id:-1})
journey.index({userId:1,'best.score':-1,'best.achievedAt':1})
export const Journey = model('Journey',journey)

export const User = model('User', user)
export const Session = model('Session', session)
export const GameSave = model('GameSave', gameSave)
