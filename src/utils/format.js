const number = new Intl.NumberFormat('vi-VN')

export function yen(amount) {
  return number.format(amount) + ' ¥'
}

export function signedYen(amount) {
  return (amount > 0 ? '+' : '') + yen(amount)
}
