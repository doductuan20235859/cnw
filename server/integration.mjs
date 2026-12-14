import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import mongoose from 'mongoose'
import axios from 'axios'
import { MongoMemoryServer } from 'mongodb-memory-server-core'
import { app } from './app.js'
import { Journey, Session, User } from './models.js'

test('Express + MongoDB · tài khoản, hành trình, giao dịch đồng thời và tải lại',async t=>{
  const db=await MongoMemoryServer.create()
  t.after(async()=>{await mongoose.disconnect();await db.stop()})
  await mongoose.connect(db.getUri('journey_tests'))
  await Promise.all([User.init(),Session.init(),Journey.init()])
  const server=app.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>server.close())
  const root='http://127.0.0.1:'+server.address().port+'/api'
  function client(){
    let cookie=''
    return async (path,method='GET',body,status=200)=>{
      const response=await fetch(root+path,{method,headers:{cookie,'X-XKLD-Client':'web','Content-Type':'application/json'},
        body:body && JSON.stringify(body)})
      const session=response.headers.get('set-cookie')
      if(session) cookie=session.split(';')[0]
      const result=response.status===204 ? {} : await response.json()
      if(status===null) return {status:response.status,...result}
      assert.equal(response.status,status,path+' '+(result.message ?? response.status))
      return result
    }
  }
  const a=client(),b=client()
  const credentials={name:'Tester',email:'one@example.test',password:randomUUID()}
  const player={name:'Thử nghiệm',age:22,avatarId:'minh'}
  const create={player,challenge:true,state:{farm:{money:9999999}}}
  await a('/journeys','GET',null,401)
  await a('/auth/register','POST',credentials,201)
  await b('/auth/register','POST',{...credentials,email:'two@example.test'},201)
  const {save}=await a('/journeys','POST',create,201)
  const path='/journeys/'+save.id
  assert.equal(save.state.farm.money,4500)
  assert.equal(save.state.run.challenge,true)
  assert.deepEqual(save.state.farm.collection,{})
  await b(path,'GET',null,404)
  assert.deepEqual((await b('/journeys')).slots,[])
  await b(path+'/player','PUT',{player,revision:1},409)
  await a(path+'/commands','POST',{command:'setMoney',args:[99999],revision:1},400)
  await a(path+'/commands','POST',{command:'journey',args:['start',0,{id:'office'}],revision:1},422)
  const cmd={command:'digLotus',args:[50,20,false,false,0],revision:1}
  const responses=await Promise.all([1,2].map(()=>a(path+'/commands','POST',cmd,null)))
  const successful=responses.filter(r=>r.save)
  assert.equal(successful.length,1)
  assert.equal(responses.find(r=>!r.save).status,409)
  let current=successful[0].save
  assert.equal(current.state.run.left,19)
  assert.equal(current.state.bank.transactions.length,1)
  assert.equal(current.state.farm.money,4500+successful[0].result.reward)
  async function play(command,...args) {
    const result=await a(path+'/commands','POST',{command,args,revision:current.revision})
    current=result.save
    return result.result
  }
  await play('confirmPayment',{type:'debt',amount:1000,balance:current.state.farm.money,revision:1})
  assert.equal(current.state.bank.debt,499000)
  await play('buyLotusFood',3)
  await play('restAtHome')
  assert.equal(current.state.farm.health,84)
  await play('recordKanaAnswer','hiragana-a',true)
  assert.equal(current.state.study.attempts['hiragana-a'].right,1)
  await play('journey','start',1,{id:'load'})
  const first=current.state.run.shift.tasks[0]
  await play('journey','answer',2,{choice:first.valid.indexOf(true)})
  assert.equal(current.state.run.shift.score,1)
  await a('/auth/logout','POST',{},204)
  await a(path,'GET',null,401)
  await a('/auth/login','POST',credentials)
  assert.deepEqual((await a(path)).save,current)
  await play('journey','submit',3)
  assert.equal(current.state.run.left,18)
  const second=await a('/journeys','POST',{player,challenge:false},201)
  assert.equal(second.save.state.run.challenge,false)
  assert.equal((await a('/journeys')).slots.length,2)
  const active=await a(path+'/select','POST',{revision:current.revision})
  const renamed=await a(path+'/player','PUT',{player:{...player,name:'Tên mới'},revision:active.save.revision})
  assert.equal(renamed.save.player.name,'Tên mới')
  assert.equal((await a('/journeys')).slots[0].id,save.id)
  assert.equal((await Journey.findById(save.id)).state.bank.debt,499000)

  // Run the real browser store and Axios client against Express. Supply only
  // the origin, cookie jar and storage that a browser would normally provide.
  const http=axios.getAdapter('http')
  const previous=axios.defaults.adapter
  let jar='',storage=null
  axios.defaults.adapter=async config=>{
    config.baseURL=root
    if(jar) config.headers.set('Cookie',jar)
    const response=await http(config)
    if(response.headers['set-cookie']) jar=response.headers['set-cookie'][0].split(';')[0]
    return response
  }
  globalThis.window={localStorage:{getItem:()=>storage,setItem:(_,data)=>{storage=data}}}
  t.after(()=>{axios.defaults.adapter=previous;delete globalThis.window})
  const {useGameStore:store}=await import('../src/stores/gameStore.js')
  const get=store.getState
  await get().startCloud()
  get().newRun(false)
  const original=get().farm.money
  assert(await get().loginCloud(credentials,false))
  assert.equal(get().cloudPlayer.name,'Tên mới')
  assert.equal(get().bank.debt,499000)
  assert.equal(get().archives.length,1)
  assert(await get().selectCloud(0))
  assert.equal(get().cloudVersion.id,second.save.id)
  assert(await get().saveCloudPlayer(player,true,false))
  const currentId=get().cloudVersion.id
  const receipt=await get().digLotus(50,20,false,false,0)
  assert(receipt.reward>0)
  await Promise.all([get().recordKanaAnswer('hiragana-a',true),get().rememberKana('hiragana-a',true)])
  assert.equal(get().pending,0)
  assert.equal(get().syncError,'')
  assert.equal(get().cloudVersion.revision,4)
  assert.equal(JSON.parse(storage).state.farm.money,original)
  assert(!storage.includes(currentId))
  assert(await get().logoutCloud())
  assert.equal(get().farm.money,original)
  assert(await get().loginCloud(credentials,false))
  assert.equal(get().cloudVersion.id,currentId)
  assert.equal(get().farm.money,original+receipt.reward)
  assert.equal(get().study.remembered['hiragana-a'],true)
  assert.equal(get().study.attempts['hiragana-a'].right,1)
  assert.equal(get().archives.length,2)
  // A second tab editing the same slot invalidates the first tab's revision.
  await a('/journeys/'+currentId+'/player','PUT',{player,revision:get().cloudVersion.revision})
  assert.equal(await get().buyLotusFood(3),null)
  assert.equal(get().syncBlocked,true)
  assert.equal((await Journey.findById(currentId)).state.farm.money,original+receipt.reward)

  // Set up a funded trip directly in the isolated fixture, never via the public API.
  await Journey.updateOne({_id:second.save.id},{$set:{'state.farm.money':20000}})
  current=(await a('/journeys/'+second.save.id)).save
  async function travel(type,fields={}) {
    const trip=current.state.travel.active
    const result=await a('/journeys/'+current.id+'/commands','POST',{
      revision:current.revision,command:'travelAction',
      args:[{type,trip:trip?.id,action:trip?.current,...fields}],
    })
    current=result.save
  }
  await travel('depart',{place:'fuji',plan:['special']})
  await travel('arrive')
  await travel('start',{action:'special'})
  await travel('finish',{result:{score:90}})
  await travel('end')
  const savedTrip=await Journey.findById(second.save.id)
  assert.equal(savedTrip.state.farm.money,5000)
  assert.equal(savedTrip.state.travel.history[0].stars,3)
  assert.equal(savedTrip.state.travel.progress.fuji.scores.special,90)
  assert.equal(savedTrip.state.bank.transactions.length,1)
})
