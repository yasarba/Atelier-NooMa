const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function mix(a: string, b: string, t: number) {
  const [from, to] = [rgb(a), rgb(b)]
  return '#' + from.map((v, i) => Math.round(v + (to[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

const WARM_LIGHT = '#fff8ef'
const WARM_SHADOW = '#140b07'

export function fabricTones(hex: string) {
  return {
    bright: mix(hex, WARM_LIGHT, 0.24),
    top: mix(hex, WARM_LIGHT, 0.14),
    light: mix(hex, WARM_LIGHT, 0.06),
    base: hex,
    dark: mix(hex, WARM_SHADOW, 0.24),
    deep: mix(hex, WARM_SHADOW, 0.4),
    core: mix(hex, WARM_SHADOW, 0.62),
  }
}
