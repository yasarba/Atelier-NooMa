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

// wcag relative luminance
function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// a fabric colour as the accent: darkened towards ink until its readable as text on surface
// and on the chosen block (13% accent into paper, see index.css), and paper text on it is too.
// ivoor and oudroze need a lot, wijnrood and ink nothing
export function accentFrom(hex: string, { paper, surface, ink }: { paper: string; surface: string; ink: string }) {
  for (let t = 0; t <= 1; t += 0.05) {
    const c = mix(hex, ink, t)
    if (contrast(c, surface) >= 4.5 && contrast(c, mix(paper, c, 0.13)) >= 4.5) return c
  }
  return ink
}
