import { busy } from './rules.js'
import { recordTransaction, createBank } from '../bank/bankRules.js'
import { gameTime } from './calendar.js'

// Price, thermal range and sprite colours belong to the catalogue, never a client request.
export const clothes={
  basic:{slot:'top',name:'Áo thường ngày',price:0,min:15,max:25},
  tee:{slot:'top',name:'Áo thun biển xanh',price:650,min:24,max:40,colors:['#16436c','#398abe','#89e4ed'],style:'tee'},
  polo:{slot:'top',name:'Polo bạc hà',price:850,min:21,max:32,colors:['#125542','#26a688','#98edd0'],style:'polo'},
  knit:{slot:'top',name:'Áo len lá phong',price:1350,min:9,max:18,colors:['#7d2632','#bf4231','#f78941'],style:'knit'},
  denim:{slot:'top',name:'Áo khoác denim',price:1750,min:12,max:21,colors:['#222657','#3b589e','#689ce0'],style:'jacket'},
  rain:{slot:'top',name:'Áo mưa vàng',price:1200,min:8,max:32,colors:['#a35421','#ec9725','#ffdf58'],style:'rain'},
  parka:{slot:'top',name:'Phao tuyết đỏ',price:2600,min:-15,max:10,colors:['#631e3a','#af2447','#f35660'],style:'coat'},
  pine:{slot:'top',name:'Măng tô xanh rêu',price:2850,min:-5,max:12,colors:['#193d40','#23635d','#4f9881'],style:'coat'},
  regular:{slot:'bottom',name:'Quần thường ngày',price:0,min:12,max:28},
  shorts:{slot:'bottom',name:'Quần short cát',price:600,min:24,max:40,colors:['#9c643b','#efbc70'],style:'shorts'},
  jeans:{slot:'bottom',name:'Jeans chàm',price:1050,min:9,max:23,colors:['#203767','#4466aa']},
  wool:{slot:'bottom',name:'Quần dạ nâu',price:1550,min:-15,max:14,colors:['#543342','#97604a']},
  track:{slot:'bottom',name:'Quần thể thao',price:950,min:16,max:30,colors:['#253440','#338476'],style:'stripe'},
}
export const starter={owned:['basic','regular'],top:'basic',bottom:'regular'}

export function outfitFor(weather, ids=Object.keys(clothes)) {
  const t=weather.temperature
  function score(item) {
    if (weather.sky==='snow' && item===clothes.parka && t<=item.max) return -100
    const rain=item.style==='rain'
    const mismatch=Math.max(0,item.min-t,t-item.max)
    return mismatch*6+Math.abs(t-(item.min+item.max)/2)+(rain?(weather.sky==='rain'?-65:70):0)
  }
  function best(slot) {
    return ids.filter(id=>clothes[id].slot===slot).sort((a,b)=>score(clothes[a])-score(clothes[b]))[0]
  }
  return {top:best('top'),bottom:best('bottom')}
}

export function dress(s,action,seq,id) {
  const {run,farm}=s
  const room=(run.place??'room')==='room'
  const shop=run.place==='boutique'
  if (busy(s) || seq!==run.seq || (!room && !shop)) return
  const wardrobe=run.wardrobe??starter
  function wear(change) {
    return {run:{...run,seq:seq+1,wardrobe:{...wardrobe,...change}}}
  }
  if (action==='suggest' && id==='today') {
    const best=outfitFor(gameTime(run),wardrobe.owned)
    if (wardrobe.top===best.top && wardrobe.bottom===best.bottom) return
    return wear(best)
  }
  if (!Object.hasOwn(clothes,id)) return
  const {slot,name,price}=clothes[id]
  if (action==='wear' && wardrobe.owned.includes(id) && wardrobe[slot]!==id) return wear({[slot]:id})
  if (action!=='buy' || !shop || wardrobe.owned.includes(id) || farm.money<price) return
  const money=farm.money-price
  const bank=recordTransaction(s.bank??createBank(farm),farm.money,money,'clothes',name)
  return {...wear({owned:[...wardrobe.owned,id],[slot]:id}),farm:{...farm,money},bank}
}
