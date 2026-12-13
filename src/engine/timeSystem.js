export function getWeekLabel(week, weeksPerYear) {
  return { year: Math.floor((week - 1) / weeksPerYear) + 1, weekOfYear: (week - 1) % weeksPerYear + 1 }
}

export function canSettleWeek(game) {
  return game.phase === 'PLAYING' && game.settledWeek !== game.week
}
