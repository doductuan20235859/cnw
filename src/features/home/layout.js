// Percentages of the room image: horizontal center, baseline, width, height, layer.
export const positions = {
  wardrobe: [7.5, 49, 11, 42, 1], mirror: [16.2, 45, 5, 35, 1],
  dining: [56, 88, 18, 15, 5],
  bed: [16, 91, 22, 34, 3], cooling: [34, 95, 9, 20, 6],
  ac: [71.5, 10, 15, 9, 4], desk: [43, 57, 21, 17, 3],
  shelf: [26, 55, 11, 22, 3], chair: [43, 67, 8, 16, 6],
  lamp: [37.3, 46, 4.8, 10, 5], computer: [45, 45, 11, 15, 5],
  gaming: [45, 45, 14, 15, 5], fridge: [94, 58, 11, 26, 3],
  microwave: [80.5, 32, 9, 10, 3], rice: [88, 31, 6, 9, 3],
  washer: [81.5, 58, 11, 19, 3], tv: [63, 54, 17, 18, 3],
  smalltv: [63, 54, 12, 15, 3], sofa: [85, 96, 24, 22, 5],
  console: [68, 62, 8, 8, 4], radio: [57, 62, 6, 8, 4],
  plant: [29, 66, 7, 13, 5], flowers: [59, 35, 6, 10, 3],
  picture: [7.5, 29, 9, 10, 2], clock: [23.5, 28, 6, 9, 2],
  curtains: [50, 38, 49, 36, 1], rug: [54, 96, 37, 28, 1],
  light: [4.8, 72, 8, 24, 5], fish: [88, 74, 13, 15, 4],
}

// Only the footprint blocks feet. Curtains, rugs and wall decorations are passable.
const depth = {
  bed:32, dining:15, desk:7, shelf:6, chair:8, fridge:8, washer:7,
  sofa:16, tv:5, radio:4, console:4, plant:5, light:5, fan:7, fish:6,
}

export function floorDepth(item) {
  return depth[item.id] ?? depth[item.slot] ?? 0
}

export function furnitureBounds(item) {
  const [cx,y,width] = positions[item.id] ?? positions[item.slot]
  const d = floorDepth(item)
  if (!d) return null
  // Include 1.5% on either side for the player's shoes.
  return [cx-width/2-1.5,y-d,cx+width/2+1.5,y+1]
}

export function objectLayer(item, layer) {
  if (item.slot==='bed' || item.id==='rug') return layer
  const [,y] = positions[item.id] ?? positions[item.slot]
  if (floorDepth(item)) return Math.round(y*2)
  if (['lamp','gaming','computer'].includes(item.id)) return 115
  return layer
}
