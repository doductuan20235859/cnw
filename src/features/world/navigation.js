import { district, exits } from '../../../shared/features/journey/district.js'
import { byId } from '../../../shared/features/home/homeRules.js'
import { furnitureBounds } from '../home/layout.js'

// The grid uses the same 0–100 image coordinates as rendering. Paths are
// authored along outdoor roads, and free floor space is derived indoors.
const size = 101
const key = (x,y)=>y*size+x
const point = k=>[k%size,Math.floor(k/size)]
const inside = (x,y)=>x>=0 && x<size && y>=0 && y<size
const distance = ([x,y],[u,v])=>Math.hypot(1.5*(u-x),v-y)
export const lengthOf = route=>route.slice(1).reduce((n,p,i)=>n+distance(route[i],p),0)
const rooms = new WeakMap()
const outdoors = new Map()
export const roads = {
  alley:[[46,33],[46,38],[48,42],[48,62],[47,69],[41,77],[40,82],[40,100]],
  park:[[50,99],[50,79],[48,73],[36,70],[26,64],[20,56],[20,49],[22,43],[31,37],
    [34,30],[42,27],[51,28],[59,33],[67,36],[73,42],[75,50],[73,58],[70,63],[62,68],[53,72],[50,79]],
}

function trace(a,b,visit) {
  const steps = Math.ceil(distance(a,b)*3) || 1
  let lastX, lastY
  for (let i=0;i<=steps;i++) {
    const x = Math.round(a[0]+(b[0]-a[0])*i/steps)
    const y = Math.round(a[1]+(b[1]-a[1])*i/steps)
    if (i && x!==lastX && y!==lastY && (!visit(lastX,y) || !visit(x,lastY))) return false
    if (!visit(x,y)) return false
    lastX=x
    lastY=y
  }
  return true
}

function street(place) {
  if (outdoors.has(place)) return outdoors.get(place)
  const cells = new Uint8Array(size*size)
  const { trail,approach }=district[place]
  const paths = [roads[place] || [...trail,...approach]]
  if (exits[place]) paths.push(exits[place])
  const {checkout,mirror,meal}=district[place]
  if (checkout) paths.push([approach.at(-1),...checkout])
  if (mirror) paths.push([trail.at(-1),...mirror])
  if (meal) paths.push([approach.at(-1),...meal.points])
  if (place==='park') paths.push([[22,43],[28,38],[28,34]], [[67,36],[69,29],[71,27],[74,25],[76,25]])
  else if (place==='alley') paths.push([[48,38],[69,37],[75,34],[80,21],[88,17],[96,17],[97,0]])
  for (const path of paths) for (let i=1;i<path.length;i++) {
    trace(path[i-1],path[i],(x,y)=>{
      for (let u=x-2;u<=x+2;u++) for (let v=y-2;v<=y+2;v++) {
        if (inside(u,v)) cells[key(u,v)]=1
      }
      return true
    })
  }
  outdoors.set(place,cells)
  return cells
}

function floor(equipped) {
  if (rooms.has(equipped)) return rooms.get(equipped)
  const cells = new Uint8Array(size*size)
  for (let y=51;y<=100;y++) {
    const edge = y>97 ? [40,44] : [4,96]
    cells.fill(1,key(edge[0],y),key(edge[1],y)+1)
  }
  const items = [{id:'dining'}, ...Object.values(equipped).map(id=>byId[id]).filter(Boolean)]
  for (const item of items) {
    const bounds = furnitureBounds(item)
    if (!bounds) continue
    const [l,t,r,b] = bounds
    for (let y=t;y<=b;y++) cells.fill(0,key(Math.max(0,Math.ceil(l)),y),key(Math.min(100,Math.floor(r)),y)+1)
  }
  rooms.set(equipped,cells)
  return cells
}

export function navigation(place,home) {
  const cells = place==='room' ? floor(home.equipped) : street(place)
  const open = (x,y)=>inside(x,y) && !!cells[key(x,y)]
  const clear = (a,b)=>trace(a,b,open)
  function nearby(pos,limit) {
    const [x,y] = pos.map(Math.round)
    if (open(x,y)) return pos
    let best=null, cost=Infinity
    for (let u=Math.max(0,x-limit);u<=Math.min(size-1,x+limit);u++) for (let v=Math.max(0,y-limit);v<=Math.min(size-1,y+limit);v++) {
      if (!open(u,v)) continue
      const d = distance(pos,[u,v])
      if (d<cost) { best=[u,v]; cost=d }
    }
    return best
  }

  // A* with a distance heuristic that accounts for the map's 3:2 aspect.
  // Check line of sight before searching and again when simplifying the result.
  function route(start,goal) {
    const a=nearby(start,10), b=nearby(goal,10)
    if (!a || !b) return null
    if (clear(a,b)) return [a,b]
    const first=key(...a.map(Math.round)), target=key(...b.map(Math.round))
    const cost = new Map([[first,0]]), parent=new Map()
    const pending = new Map([[first,distance(a,b)]])
    while (pending.size) {
      let current, min=Infinity
      for (const [id,score] of pending) if (score<min) { current=id; min=score }
      if (current===target) {
        const path=[b]
        while (parent.has(current)) {
          current=parent.get(current)
          path.push(point(current))
        }
        path.push(a)
        const smooth=[a]
        let i=path.length-1
        while (i>0) {
          let j=0
          while (j<i && !clear(path[i],path[j])) j++
          if (j===i) return null
          smooth.push(path[j])
          i=j
        }
        return smooth
      }
      pending.delete(current)
      const [x,y] = point(current)
      for (let u=x-1;u<=x+1;u++) for (let v=y-1;v<=y+1;v++) {
        if (!open(u,v) || !open(x,v) || !open(u,y)) continue
        const next=key(u,v), total=cost.get(current)+distance([x,y],[u,v])
        if (total >= (cost.get(next) ?? Infinity)) continue
        cost.set(next,total)
        parent.set(next,current)
        pending.set(next,total+distance([u,v],b))
      }
    }
    return null
  }
  function through(start,goals) {
    const result=[start]
    for (const goal of goals) {
      const leg=route(result.at(-1),goal)
      if (!leg) return null
      if (result.length===1) result[0]=leg[0]
      if (lengthOf(leg)>0.01) result.push(...leg.slice(1))
    }
    return result
  }
  // A tap on scenery should lead to the closest path. Keep the stricter
  // snapping limit in route() for scripted actions and furniture.
  function walkTarget(pos) {
    if (!pos.every(v=>Number.isFinite(v) && v>=0 && v<=100)) return null
    return nearby(pos,size-1)
  }
  return { clear, route, through, walkTarget }
}

const targets = {
  wardrobe:[9,54], mirror:[17,54], dining:[55,70], fridge:[93,63], desk:[43,69],
  shelf:[26,57], lamp:[36,62], light:[9,55], cooling:[35,83], chair:[43,70],
  computer:[43,69], radio:[56,66], console:[68,66], fish:[78,69], tv:[62,65],
  sofa:[80,76], washer:[80,62], plant:[31,69], microwave:[75,58], rice:[75,58],
}
export const interactionPoint = item=>targets[item.id] ?? targets[item.slot]
export const facingFor = item=>['fish','fridge'].includes(item.id) ? 'right' : ['dining','sofa','cooling'].includes(item.id) ? 'front' : 'back'
