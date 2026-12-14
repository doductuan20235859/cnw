import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import mongoose from 'mongoose'
import axios from 'axios'
import { MongoMemoryServer } from 'mongodb-memory-server-core'
import { app } from './app.js'
import { backfillLeaderboard, buildLeaderboardPipeline } from './leaderboard.js'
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
  await a('/journeys','POST',create,401)
  assert.equal((await a('/auth/session')).user,null)
  await a('/auth/register','POST',credentials,201)
  assert.equal((await a('/auth/session')).user.email,credentials.email)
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
  await play('journey','start',current.state.run.seq,{id:'load'})
  const first=current.state.run.shift.tasks[0]
  await play('journey','answer',current.state.run.seq,{choice:first.valid.indexOf(true)})
  assert.equal(current.state.run.shift.score,1)
  await a('/auth/logout','POST',{},204)
  await a(path,'GET',null,401)
  assert.equal((await a('/auth/session')).user,null)
  await a('/auth/login','POST',{...credentials,email:'  ONE@EXAMPLE.TEST '})
  assert.equal((await a('/auth/session')).user.email,credentials.email)
  assert.deepEqual((await a(path)).save,current)
  await play('journey','submit',current.state.run.seq)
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

  assert.ok(await get().retryCloud())
  assert.equal(get().syncBlocked,false)
  assert.equal(get().cloudVersion.id,currentId)
  assert.ok(await get().logoutCloud())
  assert.equal(get().cloudPlayer,null)
  assert.equal(get().farm.money,original)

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

  // Replay the invitation through the public API and a new session.
  let slot=(await b('/journeys','POST',create,201)).save
  const endpoint='/journeys/'+slot.id
  async function storyCommand(command,action,data) {
    const args=command==='confirmPayment' ? [action] : [action,slot.state.run.seq]
    if (data!==undefined) args.push(data)
    slot=(await b(endpoint+'/commands','POST',{revision:slot.revision,command,args})).save
  }
  await storyCommand('firstShift','pin')
  await storyCommand('arrive','alley')
  await storyCommand('firstShift','japanese')
  await storyCommand('arrive','depot')
  await storyCommand('journey','start',{id:'load'})
  for(let i=0;i<5;i++) {
    const choice=slot.state.run.shift.tasks[i].valid.indexOf(true)
    await storyCommand('journey','answer',{choice})
    await storyCommand('journey',i===4?'submit':'continue')
  }
  const paid=slot.state
  assert.equal(paid.run.firstShift.result.wage,paid.run.receipt.wage)
  assert.equal(paid.run.left,19)
  await storyCommand('arrive','room')
  const claim={revision:slot.revision,command:'firstShift',args:['wall',slot.state.run.seq]}
  await storyCommand('firstShift','wall')
  await b(endpoint+'/commands','POST',claim,409)
  await b(endpoint+'/commands','POST',{...claim,revision:slot.revision,args:['journal',slot.state.run.seq]},422)
  await b('/auth/logout','POST',{},204)
  await b('/auth/login','POST',{...credentials,email:'two@example.test'})
  const restored=(await b(endpoint)).save.state
  assert.equal(restored.run.firstShift.card,'wall')
  assert.equal(restored.run.firstShift.tip,'japanese')
  assert.deepEqual(restored.bank,paid.bank)
  assert.equal((await a(path)).save.state.run.firstShift,undefined)

  await storyCommand('arrive','depot')
  await storyCommand('districtLife','repeat',0)
  const retry={revision:slot.revision,command:'districtLife',args:['fragile',slot.state.run.seq,1]}
  await storyCommand('districtLife','fragile',1)
  await b(endpoint+'/commands','POST',retry,409)
  await b(endpoint+'/commands','POST',{...retry,revision:slot.revision,args:['mentor',slot.state.run.seq,'labels']},422)
  assert.deepEqual(slot.state.study,paid.study)
  await storyCommand('journey','start',{id:'load'})
  for(let i=0;i<5;i++) {
    const choice=slot.state.run.shift.tasks[i].valid.indexOf(true)
    await storyCommand('journey','answer',{choice})
    await storyCommand('journey',i===4?'submit':'continue')
  }
  const balance=slot.state.farm.money
  await storyCommand('districtLife','mentor','weight')
  assert.equal(slot.state.farm.money,balance)
  await storyCommand('arrive','river')
  await Journey.updateOne({_id:slot.id},{$set:{'state.run.left':4}})
  await storyCommand('districtLife','festival',1)
  const reload=(await b(endpoint)).save.state
  assert.equal(reload.run.left,3)
  assert.equal(reload.run.life.mentor,'weight')
  assert.equal(reload.run.life.phrases.repeat,'learned')
  assert.equal(reload.run.life.photos[0],1)
  assert.equal((await a(path)).save.state.run.life?.mentor,undefined)

  await storyCommand('arrive','market')
  await b(endpoint+'/commands','POST',{revision:slot.revision,command:'fashion',args:['buy',slot.state.run.seq,'rain']},422)
  await storyCommand('arrive','boutique')
  const oldMoney=slot.state.farm.money
  const purchase={revision:slot.revision,command:'fashion',args:['buy',slot.state.run.seq,'rain']}
  await storyCommand('fashion','buy','rain')
  await b(endpoint+'/commands','POST',purchase,409)
  await b(endpoint+'/commands','POST',{...purchase,revision:slot.revision,args:['buy',slot.state.run.seq,'rain']},422)
  await b(endpoint+'/commands','POST',{...purchase,revision:slot.revision,args:['buy',slot.state.run.seq,'tee',0]},400)
  assert.equal(slot.state.farm.money,oldMoney-1200)
  assert.equal(slot.state.bank.transactions[0].type,'clothes')
  await storyCommand('future','goal','growth')
  await storyCommand('arrive','classroom')
  await storyCommand('future','skill','train')
  await storyCommand('arrive','room')
  await storyCommand('future','family','education')
  const complete={command:'future',args:['ending',slot.state.run.seq,'stay'],revision:slot.revision}
  await b(endpoint+'/commands','POST',complete,422)
  // Seed a late-game balance in this isolated database only.
  await Journey.updateOne({_id:slot.id},{$set:{'state.bank.debt':0,'state.bank.sent':1999999}})
  await storyCommand('confirmPayment',{type:'family',amount:1,revision:slot.state.bank.transactions.length,balance:slot.state.farm.money})
  await storyCommand('future','ending','stay')
  await b(endpoint+'/commands','POST',{...complete,revision:slot.revision,args:['ending',slot.state.run.seq,'return']},422)
  const epilogue=(await b(endpoint)).save.state
  assert.equal(epilogue.run.challenge,false)
  assert.equal(epilogue.run.wardrobe.top,'rain')
  assert.equal(epilogue.run.future.ending.route,'stay')
  assert.equal((await a(path)).save.state.run.wardrobe,undefined)

  // Simulate a second late night, then buy medicine and reload the same save.
  await Journey.updateOne({_id:slot.id},{$set:{'state.run.left':18,'state.run.minutes':215,'state.run.sleep':{late:1,ill:false,rested:0}}})
  await storyCommand('journey','service',{id:'read'})
  assert.equal(slot.state.run.sleep.ill,true)
  assert.equal(slot.state.run.left,17)
  await storyCommand('arrive','pharmacy')
  const cash=slot.state.farm.money
  await storyCommand('journey','service',{id:'pharmacy'})
  await b(endpoint+'/commands','POST',{revision:slot.revision,command:'journey',args:['service',slot.state.run.seq,{id:'pharmacy'}]},422)
  const cured=(await b(endpoint)).save.state
  assert.equal(cured.run.minutes,20)
  assert.equal(cured.run.sleep.ill,false)
  assert.equal(cured.farm.money,cash-550)
})

test('Leaderboard · xếp hạng toàn máy chủ, trùng tên, nhiều bản lưu, hòa điểm, phân trang và backfill', async (t) => {
  const db = await MongoMemoryServer.create()
  t.after(async () => { await mongoose.disconnect(); await db.stop() })
  await mongoose.connect(db.getUri('leaderboard_tests'))
  await Promise.all([User.init(), Session.init(), Journey.init()])
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const root = 'http://127.0.0.1:' + server.address().port + '/api'

  function client() {
    let cookie = ''
    return async (path, method = 'GET', body, status = 200) => {
      const response = await fetch(root + path, {
        method,
        headers: { cookie, 'X-XKLD-Client': 'web', 'Content-Type': 'application/json' },
        body: body && JSON.stringify(body),
      })
      const session = response.headers.get('set-cookie')
      if (session) cookie = session.split(';')[0]
      const result = response.status === 204 ? {} : await response.json()
      if (status === null) return { status: response.status, ...result }
      assert.equal(response.status, status, path + ' ' + (result.message ?? response.status))
      return result
    }
  }

  const guest = client(), u1 = client(), u2 = client(), u3 = client()
  const player = { name: 'Nhân vật A', age: 23, avatarId: 'minh' }
  const pw = randomUUID()

  // Hai tài khoản trùng tên 'Trùng Tên' và một tài khoản thứ 3 để kiểm tra phân trang.
  await u1('/auth/register', 'POST', { name: 'Trùng Tên', email: 'dup1@example.test', password: pw }, 201)
  await u2('/auth/register', 'POST', { name: 'Trùng Tên', email: 'dup2@example.test', password: pw }, 201)
  await u3('/auth/register', 'POST', { name: 'Người Thứ Ba', email: 'third@example.test', password: pw }, 201)

  // Khách xem bảng rỗng & kiểm tra tham số sai trả 400.
  const emptyBoard = await guest('/leaderboard')
  assert.deepEqual(emptyBoard, { items: [], page: 1, limit: 20, total: 0, me: null })
  await guest('/leaderboard?page=0', 'GET', null, 400)
  await guest('/leaderboard?limit=51', 'GET', null, 400)
  await guest('/leaderboard?page=abc', 'GET', null, 400)

  // Chế độ Tự do và hành trình Thử thách chưa đi lượt nào không được ghi điểm.
  const freeRun = (await u1('/journeys', 'POST', { player, challenge: false }, 201)).save
  await u1('/journeys/' + freeRun.id + '/commands', 'POST', { command: 'digLotus', args: [50, 20, false, false, 0], revision: 1 })
  const zeroTurn = (await u1('/journeys', 'POST', { player, challenge: true }, 201)).save
  const path = '/journeys/' + zeroTurn.id
  const move = {command:'arrive', args:['park',0], revision:zeroTurn.revision}
  await u1(path+'/commands','POST',{...move,args:['unknown',0]},422)
  await u1(path+'/commands','POST',{...move,args:['park',1]},422)
  const {save:atPark} = await u1(path+'/commands','POST',move)
  assert.equal(atPark.state.run.place,'park')
  assert.equal(atPark.state.run.left,20)
  assert.equal(atPark.state.farm.money,4500)
  assert.equal((await u1(path)).save.state.run.place,'park')
  await u1(path+'/commands','POST',move,409)
  assert.equal((await guest('/leaderboard')).total, 0)

  // Tài khoản 1 đi 1 lượt ở hành trình Thử thách đầu tiên -> ghi kỷ lục.
  const play1 = await u1(path+'/commands','POST',{
    command:'journey',args:['service',0,{id:'walk'}],revision:atPark.revision,
  })
  assert.equal(play1.save.state.run.left,19)
  assert.equal(play1.save.state.run.place,'park')
  const doc1 = await Journey.findById(zeroTurn.id).lean()
  assert.ok(doc1.best && doc1.best.score > 0)
  const peakScore = doc1.best.score

  // Tiêu tiền mua nội thất làm giảm điểm hiện tại nhưng không được làm giảm kỷ lục best.
  await u1('/journeys/' + zeroTurn.id + '/commands', 'POST', { command: 'changeFurniture', args: ['folding', 'buy'], revision: play1.save.revision })
  const afterSpend = await Journey.findById(zeroTurn.id).lean()
  assert.equal(afterSpend.best.score, peakScore)

  // Tài khoản 1 tạo hành trình Thử thách thứ 2 với điểm cao hơn -> bảng vẫn chỉ có 1 dòng cho u1.
  const secondRun = (await u1('/journeys', 'POST', { player: { ...player, name: 'Nhân vật B' }, challenge: true }, 201)).save
  const tEarly = new Date('2026-12-14T01:00:00Z')
  const tLate = new Date('2026-12-14T02:00:00Z')
  await Journey.updateOne({ _id: secondRun.id }, {
    $set: { best: { score: 970, money: 25000, days: 17, paid: 40000, health: 80, stress: 30, achievedAt: tEarly } },
  })

  // Tài khoản 2 (trùng tên với u1) đạt đúng 970 điểm nhưng muộn hơn -> xếp sau u1.
  const u2Run = (await u2('/journeys', 'POST', { player, challenge: true }, 201)).save
  await Journey.updateOne({ _id: u2Run.id }, {
    $set: { best: { score: 970, money: 25000, days: 17, paid: 40000, health: 80, stress: 30, achievedAt: tLate } },
  })

  // Tài khoản 3 có bản lưu cũ chưa có best -> kiểm tra backfillLeaderboard.
  const u3Run = (await u3('/journeys', 'POST', { player, challenge: true }, 201)).save
  await Journey.updateOne({ _id: u3Run.id }, {
    $set: { 'state.run.week': 2, 'state.run.left': 10, 'state.farm.money': 5000, 'state.bank.paid': 10000, 'state.farm.health': 70, 'state.stress': 20 },
  })
  const bf = await backfillLeaderboard(Journey)
  assert.equal(bf.updated, 1)
  // Chạy backfill lần 2 là idempotent.
  assert.equal((await backfillLeaderboard(Journey)).updated, 0)

  // Kiểm tra bảng xếp hạng: 3 tài khoản (u1 có 2 hành trình nhưng chỉ 1 dòng), u1 hạng 1, u2 hạng 2, u3 hạng 3.
  const page1ForU3 = await u3('/leaderboard?page=1&limit=2')
  assert.equal(page1ForU3.total, 3)
  assert.equal(page1ForU3.items.length, 2)
  assert.equal(page1ForU3.items[0].rank, 1)
  assert.equal(page1ForU3.items[0].name, 'Trùng Tên')
  assert.equal(page1ForU3.items[1].rank, 2)
  assert.equal(page1ForU3.items[1].name, 'Trùng Tên')
  // u3 nằm ở trang 2 nhưng me vẫn trả đúng hạng 3 ngay khi xem trang 1.
  assert.equal(page1ForU3.me.rank, 3)
  assert.equal(page1ForU3.me.isMe, true)
  assert.equal(page1ForU3.me.name, 'Người Thứ Ba')

  // Chỉ trả các trường công khai đã quy định.
  const allowedKeys = ['rank', 'name', 'score', 'money', 'days', 'paid', 'health', 'stress', 'isMe'].sort()
  assert.deepEqual(Object.keys(page1ForU3.items[0]).sort(), allowedKeys)

  // u1 xem trang 1 thấy isMe đúng ở hạng 1, không lẫn với u2 trùng tên ở hạng 2.
  const page1ForU1 = await u1('/leaderboard?page=1&limit=2')
  assert.equal(page1ForU1.items[0].isMe, true)
  assert.equal(page1ForU1.items[1].isMe, false)
  assert.equal(page1ForU1.me.rank, 1)

  // Trang 2 hiển thị u3.
  const page2ForGuest = await guest('/leaderboard?page=2&limit=2')
  assert.equal(page2ForGuest.items.length, 1)
  assert.equal(page2ForGuest.items[0].rank, 3)
  assert.equal(page2ForGuest.me, null)

  // Kiểm tra explain plan trên MongoDB chạy thành công với index.
  const plan = await Journey.aggregate(buildLeaderboardPipeline({ page: 1, limit: 20 })).explain('executionStats')
  assert.ok(plan)
})
