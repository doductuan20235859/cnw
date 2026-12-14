import test from 'node:test'
import assert from 'node:assert/strict'
import { initialLotus, lotusActions, lotusState } from '../../lotus.js'
import { dayInfo, epoch, gameTime } from './calendar.js'
import { clothes, outfitFor, starter } from './fashion.js'

function game(saved=initialLotus()) {
  let state=saved
  const actions=lotusActions(patch=>{state={...state,...patch}},()=>state)
  return {
    get:()=>state, actions,
    dress:(op,id)=>actions.fashion(op,state.run.seq,id),
    decide:(step,value)=>actions.future(step,state.run.seq,value),
    go:place=>actions.arrive(place,state.run.seq),
  }
}

test('Lịch 20 lượt khớp 7 ngày, chốt tuần và cả hai chế độ',()=>{
  const times=Array.from({length:20},(_,i)=>gameTime({week:1,left:20-i}))
  assert.deepEqual(times.map(t=>t.day),[0,0,0,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,6])
  assert.equal(times[0].full,'06/04/2026')
  assert.equal(times[19].weekday,'CN')
  assert.equal(gameTime({week:1,left:0,closing:true}).day,6)
  assert.equal(gameTime({week:2,left:20}).day,7)
  assert.equal(gameTime({week:50,left:0,challenge:true}).day,349)
  for(const time of times) {
    assert.ok(time.temperature>=time.low && time.temperature<=time.high)
    assert.equal(time.sky,dayInfo(time.day).sky)
  }
})

test('Qua năm mới, tháng nhuận, mùa và dự báo không đổi sau tải lại',()=>{
  const on=date=>dayInfo((Date.parse(date+'T00:00:00Z')-epoch)/86400000)
  assert.equal(on('2028-02-29').full,'29/02/2028')
  assert.equal(on('2028-03-01').season,'Xuân')
  assert.equal(on('2026-06-01').season,'Hạ')
  assert.equal(on('2026-09-01').season,'Thu')
  assert.equal(on('2027-01-01').season,'Đông')
  assert.equal(on('2026-12-31').day+1,on('2027-01-01').day)
  const year=Array.from({length:365},(_,day)=>dayInfo(day))
  assert.deepEqual(new Set(year.map(d=>d.sky)),new Set(['sun','rain','cloud','snow']))
  for(const today of year) assert.deepEqual(dayInfo(today.day),today)
})

test('Phối theo nhiệt độ, mưa và đồ đã có',()=>{
  assert.equal(outfitFor({temperature:22,sky:'rain'}).top,'rain')
  assert.equal(outfitFor({temperature:1,sky:'snow'}).top,'parka')
  assert.equal(outfitFor({temperature:33,sky:'sun'}).bottom,'shorts')
  assert.deepEqual(outfitFor({temperature:8,sky:'rain'},starter.owned),{top:'basic',bottom:'regular'})
})

test('Chỉ mua tại tiệm thời trang, chống lặp, không tự mua gợi ý và giữ trang phục từng ô',()=>{
  const g=game()
  assert.equal(g.dress('buy','rain'),false)
  g.go('market')
  const beforeMarket=g.get()
  assert.equal(g.dress('buy','rain'),false)
  assert.equal(g.get(),beforeMarket)
  g.go('boutique')
  const before=g.get()
  assert.equal(g.dress('buy','constructor'),false)
  assert.equal(g.dress('wear','rain'),false)
  assert.ok(g.dress('buy','rain'))
  assert.equal(g.actions.fashion('buy',before.run.seq,'tee'),false)
  assert.equal(g.dress('buy','rain'),false)
  assert.ok(g.dress('buy','jeans'))
  g.go('room')
  assert.ok(g.dress('wear','basic'))
  assert.equal(g.get().run.wardrobe.bottom,'jeans')
  const balance=before.farm.money-clothes.rain.price-clothes.jeans.price
  assert.equal(g.get().farm.money,balance)
  assert.equal(g.get().bank.transactions.length,2)
  assert.equal(g.get().bank.transactions[0].type,'clothes')
  assert.equal(g.get().run.left,20)
  const restored=game(JSON.parse(JSON.stringify(lotusState(g.get()))))
  assert.deepEqual(restored.get().run.wardrobe,g.get().run.wardrobe)
  restored.dress('suggest','today')
  assert.equal(restored.get().farm.money,balance)
  assert.equal(game().get().run.wardrobe,undefined)
  g.go('boutique')
  assert.equal(g.dress('buy','parka'),false)
})

test('Ảnh bên sông giữ lại đúng bộ đang mặc lúc chụp',()=>{
  const s=initialLotus()
  Object.assign(s.run,{place:'boutique',left:3})
  const g=game(s)
  assert.ok(g.dress('buy','rain'))
  g.go('river')
  assert.ok(g.actions.districtLife('festival',g.get().run.seq,1))
  g.go('room')
  assert.ok(g.dress('wear','basic'))
  assert.deepEqual(g.get().run.life.photoOutfits[0],{top:'rain',bottom:'regular'})
})

test('Đang bận không đổi trang phục hoặc kết cục',()=>{
  for(const lock of [{shift:{}},{closing:true},{ending:{}}]) {
    const s=initialLotus()
    Object.assign(s.run,lock,{place:'boutique'})
    const g=game(s)
    assert.equal(g.dress('buy','knit'),false)
    assert.equal(g.decide('goal','roots'),false)
  }
})

for(const route of ['stay','return']) {
  test('Ngã rẽ '+route+' · lưu một lần, chơi tiếp và xem lại kết cục',()=>{
    const g=game()
    assert.equal(g.decide('skill','train'),false)
    assert.ok(g.decide('goal','growth'))
    assert.ok(g.decide('goal','roots'))
    assert.equal(g.decide('skill','train'),false)
    assert.ok(g.decide('family','education'))
    g.go('classroom')
    assert.ok(g.decide('skill','train'))
    g.go('room')
    assert.equal(g.decide('ending',route),false)
    const s=g.get()
    const final=game({...s,bank:{...s.bank,sent:2000000,debt:0}})
    assert.equal(final.decide('ending','bogus'),false)
    const before=final.get()
    assert.ok(final.decide('ending',route))
    assert.equal(final.get().bank,before.bank)
    assert.equal(final.get().run.left,before.run.left)
    assert.equal(final.get().run.ending,null)
    assert.equal(final.decide('goal','growth'),false)
    assert.equal(final.decide('ending',route==='stay'?'return':'stay'),false)
    const restored=game(JSON.parse(JSON.stringify(lotusState(final.get()))))
    assert.equal(restored.get().run.future.ending.route,route)
    assert.ok(restored.go('park'))
    assert.equal(restored.get().run.future.ending.date,'06/04/2026')
  })
}
