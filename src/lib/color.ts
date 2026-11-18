const HEX_RADIX = 16
const CHANNEL_MAX = 255

// '#a1b2c3' to [161, 178, 195]
const rgb = (hex: string) => (hex.match(/[0-9a-f]{2}/gi) ?? []).map((pair) => parseInt(pair, HEX_RADIX))

export function mix(fromHex: string, toHex: string, amount: number) {
  const from = rgb(fromHex)
  const to = rgb(toHex)
  const mixed = from.map((channel, i) => Math.round(channel + (to[i] - channel) * amount))
  return '#' + mixed.map((channel) => channel.toString(HEX_RADIX).padStart(2, '0')).join('')
}

const WARM_LIGHT = '#fff8ef'
const WARM_SHADOW = '#140b07'
// how far each tone of the drawn fabric moves towards warm light or warm shadow
const TONE_MIX = { bright: 0.24, top: 0.14, light: 0.06, dark: 0.24, deep: 0.4, core: 0.62 }

export function fabricTones(hex: string) {
  return {
    bright: mix(hex, WARM_LIGHT, TONE_MIX.bright),
    top: mix(hex, WARM_LIGHT, TONE_MIX.top),
    light: mix(hex, WARM_LIGHT, TONE_MIX.light),
    base: hex,
    dark: mix(hex, WARM_SHADOW, TONE_MIX.dark),
    deep: mix(hex, WARM_SHADOW, TONE_MIX.deep),
    core: mix(hex, WARM_SHADOW, TONE_MIX.core),
  }
}

// relative luminance and contrast as wcag 2 defines them, the numbers come from that spec
const WCAG = {
  linearUpTo: 0.03928,
  linearDivisor: 12.92,
  curveOffset: 0.055,
  curveDivisor: 1.055,
  curvePower: 2.4,
  red: 0.2126,
  green: 0.7152,
  blue: 0.0722,
  flare: 0.05,
}
// the wcag minimum for normal text
const MIN_CONTRAST = 4.5
const DARKEN_STEP = 0.05
// the chosen block is 13% accent over paper, keep in step with --chosen in index.css
const CHOSEN_MIX = 0.13

function luminance(hex: string) {
  const [red, green, blue] = rgb(hex).map((channel) => {
    const fraction = channel / CHANNEL_MAX
    if (fraction <= WCAG.linearUpTo) return fraction / WCAG.linearDivisor
    return ((fraction + WCAG.curveOffset) / WCAG.curveDivisor) ** WCAG.curvePower
  })
  return WCAG.red * red + WCAG.green * green + WCAG.blue * blue
}

function contrast(first: string, second: string) {
  const [hi, lo] = [luminance(first), luminance(second)].sort((left, right) => right - left)
  return (hi + WCAG.flare) / (lo + WCAG.flare)
}

// darkened towards ink until it reads on surface and on the chosen block
export function accentFrom(hex: string, { paper, surface, ink }: { paper: string; surface: string; ink: string }) {
  for (let amount = 0; amount <= 1; amount += DARKEN_STEP) {
    const accent = mix(hex, ink, amount)
    if (contrast(accent, surface) >= MIN_CONTRAST && contrast(accent, mix(paper, accent, CHOSEN_MIX)) >= MIN_CONTRAST)
      return accent
  }
  return ink
}
