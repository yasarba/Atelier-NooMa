const rgb = (hex: string) => {
  const packed = parseInt(hex.slice(1), 16)
  return [(packed >> 16) & 255, (packed >> 8) & 255, packed & 255]
}

export function mix(fromHex: string, toHex: string, amount: number) {
  const from = rgb(fromHex)
  const to = rgb(toHex)
  const mixed = from.map((channel, i) => Math.round(channel + (to[i] - channel) * amount))
  return '#' + mixed.map((channel) => channel.toString(16).padStart(2, '0')).join('')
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
  const [red, green, blue] = rgb(hex).map((channel) => {
    const fraction = channel / 255
    return fraction <= 0.03928 ? fraction / 12.92 : ((fraction + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(first: string, second: string) {
  const [hi, lo] = [luminance(first), luminance(second)].sort((left, right) => right - left)
  return (hi + 0.05) / (lo + 0.05)
}

// darkened to ink until it reads on surface and chosen (13% accent in index.css)
export function accentFrom(hex: string, { paper, surface, ink }: { paper: string; surface: string; ink: string }) {
  for (let amount = 0; amount <= 1; amount += 0.05) {
    const accent = mix(hex, ink, amount)
    if (contrast(accent, surface) >= 4.5 && contrast(accent, mix(paper, accent, 0.13)) >= 4.5) return accent
  }
  return ink
}
