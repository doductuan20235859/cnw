import assert from 'node:assert/strict'
import test from 'node:test'
import axios from 'axios'

const key='xkld-simulator-demo'
const profile={name:'Minh',age:23,avatarId:'minh'}
const data=new Map([['xkld-lotus-player',JSON.stringify(profile)]])
let full=false
globalThis.window={localStorage:{
  getItem:name=>data.get(name)??null,
  setItem(name,value) {
    if (full) throw new Error('Storage full')
    data.set(name,value)
  },
}}
// Axios captures its adapter when api.js creates the client.
let adapter
const original=axios.defaults.adapter
axios.defaults.adapter=config=>adapter(config)
const {useGameStore:store}=await import('./gameStore.js')
axios.defaults.adapter=original
const {storageError}=await import('./guestStorage.js')
const get=store.getState

test('Bản khách cũ giữ nhân vật, đổi ô và phục hồi sau khi đầy bộ nhớ',async()=>{
  assert.deepEqual(get().guestPlayer,profile)
  get().newRun(true,profile,{...profile,name:'Linh'})
  const saved=JSON.parse(data.get(key)).state
  assert.equal(saved.guestPlayer.name,'Linh')
  assert.equal(saved.run.challenge,true)
  full=true
  get().resumeRun(0,get().guestPlayer)
  assert.ok(storageError())
  assert.deepEqual(JSON.parse(data.get(key)).state,saved)
  full=false
  get().initializeBank()
  await store.persist.rehydrate()
  assert.equal(storageError(),'')
  assert.equal(get().guestPlayer.name,'Minh')
  assert.equal(get().run.challenge,false)
  assert.equal(get().archives[0].player.name,'Linh')
})

test('Hồ sơ khách cũ không cấp quyền tạo nhân vật tài khoản',async()=>{
  const previous=get().guestPlayer
  let requests=0
  adapter=async()=>{ requests++ }
  assert.equal(await get().saveCloudPlayer(profile,false,false),false)
  assert.equal(requests,0)
  assert.equal(get().cloudUser,null)
  assert.equal(get().cloudVersion,null)
  assert.equal(get().guestPlayer,previous)
})

test('Không lẫn ô khách khi mất mạng, lỗi tải ô, hết phiên và khôi phục',async t=>{
  t.after(()=>{adapter=null})
  const offline=()=>{throw new Error('Offline')}
  const guest=get().farm
  adapter=offline
  await Promise.all([get().startCloud(),get().startCloud()])
  assert.equal(get().syncBlocked,true)
  get().returnToIntro()
  assert.equal(get().syncBlocked,false)
  assert.equal(get().farm,guest)
  const user={name:'Tester',id:'account'}
  const credentials={email:'test@example.test',password:'fixture-password'}
  adapter=async ({url})=>url==='/auth/login'?{data:{user}}:offline()
  assert.equal(await get().loginCloud(credentials,false),false)
  assert.equal(get().syncBlocked,true)
  assert.equal(get().cloudVersion,null)
  assert.equal(get().farm,guest)
  const {initialLotus}=await import('../../shared/lotus.js')
  const state=initialLotus()
  state.farm={...state.farm,money:1234}
  const save={id:'slot123',player:{...profile,name:'Cloud'},revision:2,state}
  adapter=async ({url})=>({data:url==='/auth/session'?{user}:url==='/journeys'?{slots:[save]}:{save}})
  assert.ok(await get().retryCloud())
  assert.equal(get().cloudPlayer.name,'Cloud')
  assert.equal(get().farm.money,1234)
  assert.equal(get().newRun(true),false)
  assert.ok(!data.get(key).includes('Cloud'))
  assert.equal(JSON.parse(data.get(key)).state.farm.money,guest.money)
  let requests=0
  adapter=async ()=>{
    requests++
    throw Object.assign(new Error('Expired'),{response:{status:401}})
  }
  await Promise.all([get().buyLotusFood(3),get().buyLotusFood(4)])
  assert.equal(requests,1)
  assert.equal(get().pending,0)
  assert.ok(get().expired && get().syncBlocked)
  adapter=async()=>({data:{user:null}})
  assert.ok(await get().retryCloud())
  assert.equal(get().cloudUser,null)
  assert.equal(get().farm,guest)
  assert.equal(get().guestPlayer.name,'Minh')
})
