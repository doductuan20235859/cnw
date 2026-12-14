// Game time advances with turns, never with the computer clock. UTC avoids
// local time zones and daylight saving changing the date of an existing slot.
export const epoch=Date.UTC(2026,3,6)
const dayMs=86400000
const weekdays=['T2','T3','T4','T5','T6','T7','CN']
const seasons=['Đông','Đông','Xuân','Xuân','Xuân','Hạ','Hạ','Hạ','Thu','Thu','Thu','Đông']
const pad=n=>String(n).padStart(2,'0')

// JMA Osaka normals 1991–2020. Monthly daily lows/highs (°C) and total rain (mm).
// https://www.data.jma.go.jp/stats/data/en/normal/normal.html
const lows=[3,3.2,6,10.9,16,20.3,24.6,25.8,21.9,16,10.2,5.3]
const highs=[9.7,10.5,14.2,19.9,24.9,28,31.8,33.7,29.5,23.7,17.8,12.3]
const rainfall=[47,60.5,103.1,101.9,136.5,185.1,174.4,113,152.8,136,72.5,55.5]

function noise(day,seed) {
  let v=Math.imul(day+seed,0x45d9f3b)
  v=Math.imul(v^(v>>>16),0x45d9f3b)
  return ((v^(v>>>16))>>>0)/4294967296
}

export function dayInfo(day) {
  const date=new Date(epoch+day*dayMs)
  const m=date.getUTCMonth(), d=date.getUTCDate(), year=date.getUTCFullYear()
  // Interpolate around mid-month. Rainfall weights are a game approximation.
  const neighbor=(m+(d<15?11:1))%12
  const smooth=values=>values[m]+(values[neighbor]-values[m])*Math.abs(d-15)/31
  const delta=(noise(day,81)+noise(day-1,81)-1)*6
  const wet=noise(day,149)<0.09+smooth(rainfall)/640
  const low=Math.round(smooth(lows)+delta)
  const high=Math.max(low+3,Math.round(smooth(highs)+delta+(noise(day,287)-.5)*3-(wet?2:0)))
  const sky=wet ? low<=1?'snow':'rain' : noise(day,384)<.36?'cloud':'sun'
  const short=pad(d)+'/'+pad(m+1)
  return {day,year,month:m+1,date:d,short,full:short+'/'+year,weekday:weekdays[day%7],
    season:seasons[m],low,high,sky,week:Math.floor(day/7)+1}
}

export function gameTime(run) {
  // Closing a challenge week still belongs to Sunday until the player confirms.
  const used=Math.max(0,Math.min(19,20-run.left))
  const weekday=Math.floor(used*7/20)
  const turn=used-Math.ceil(weekday*20/7)
  const today=dayInfo((run.week-1)*7+weekday)
  const baseHour=weekday===6 ? [8,18][turn] : [7,13,19][turn]
  const endHour=weekday===6 ? [18,23][turn] : [13,19,23][turn]
  const offset=run.left===0 ? (endHour-baseHour)*60 : run.minutes??0
  const hour=baseHour+Math.floor(offset/60), minute=offset%60
  const time=pad(hour)+':'+pad(minute)
  const temperature=hour<12 ? today.low+1 : hour<17 ? today.high : Math.round((today.low+today.high)/2)
  return {...today,hour,minute,time,temperature,light:hour<12?'day':hour<17?'late':'evening',
    evening:endHour===23,remaining:(endHour-baseHour)*60-offset}
}
