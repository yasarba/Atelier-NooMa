import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { COLORS, MATERIALS, PRESETS, byId } from '../../data/sofa'
import { useI18n, type Key } from '../../lib/i18n'
import { usePortrait } from '../../lib/usePortrait'
import { useReveal } from '../../lib/useReveal'
import type { Config, MaterialId } from '../../types'
import { Choice, Swatch } from '../Configurator'
import { FabricTones } from '../FabricDefs'
import { Link } from '../Link'
import { Rise } from '../Rise'
import { SofaFront, type Highlight } from '../SofaFront'
import { BuildRender, useBuild } from './BuildRender'

type Group = Exclude<Highlight, null>
type StepKey = 'onderstel' | 'zit' | 'zijkant' | 'voetenbank' | 'stof'

export const LOUNGE = byId(PRESETS, 'lounge').modules

const STEPS: { key: StepKey; title: Key; text: Key; show: Group[] }[] = [
  { key: 'onderstel', title: 'bouw.onderstel', text: 'bouw.onderstel.tekst', show: [] },
  { key: 'zit', title: 'bouw.zit', text: 'bouw.zit.tekst', show: ['seats'] },
  { key: 'zijkant', title: 'bouw.zijkant', text: 'bouw.zijkant.tekst', show: ['seats', 'left', 'right'] },
  { key: 'voetenbank', title: 'bouw.voetenbank', text: 'bouw.voetenbank.tekst', show: ['seats', 'left', 'right', 'stool'] },
  { key: 'stof', title: 'bouw.stof', text: 'bouw.stof.tekst', show: ['seats', 'left', 'right', 'stool'] },
]

const GROUPS: Group[] = ['seats', 'left', 'right', 'stool']

// screen heights of scrolling per step. the camera plays the move on its own once u get there
const STEP = 0.45
// longer, thats where u try colours
const END = (STEPS.length - 1) * STEP + 0.55
// step 0 starts this far before the stage sticks
const EARLY = 0.3
// ms without wheel events before the next burst counts as a new step
const QUIET = 160
// px a finger has to move for a step
const SWIPE = 30
const LAST = STEPS.length - 1

// s: screen heights since the stage stuck
function stepAt(s: number) {
  return Math.min(LAST, Math.max(0, Math.floor(s / STEP)))
}

function inside(s: number) {
  return s >= 0 && s <= END
}

// at the first and last step u scroll on
function leaves(step: number, dir: number) {
  return (step === 0 && dir < 0) || (step === LAST && dir > 0)
}

export function BuildUp() {
  const { t } = useI18n()
  const title = useReveal<HTMLHeadingElement>()
  const portrait = usePortrait()
  const build = useBuild(portrait)
  const [material, setMaterial] = useState<MaterialId>('luxe')
  const [color, setColor] = useState('wijnrood')
  const [step, setStep] = useState(0)
  // the step the camera stops at, the text waits for it
  const [stopped, setStopped] = useState(-1)
  // so a title rises again every time its step comes back
  const [visits, setVisits] = useState(() => STEPS.map(() => 0))
  const [calm] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const target = useRef(0)
  const wake = useRef(() => {})
  // true while the couch moves, scrolling waits for it
  const moving = useRef(false)
  const config: Config = { ...LOUNGE, material, color }
  const holds = build?.holds
  const text = build ? stopped : step

  const measure = () => {
    const el = track.current
    const st = stage.current
    if (!el || !st) return null
    const unit = el.offsetHeight / (1 + END)
    const top = el.getBoundingClientRect().top - parseFloat(getComputedStyle(st).top)
    return { s: -top / unit, unit, top }
  }

  // came in from outside by a burst, a fling or the scrollbar: kept at the first or last step till that's over
  const held = useRef<{ step: number; until: number } | null>(null)

  // inside the stage nothing moves when the page jumps, only the step changes
  const go = (i: number) => {
    const m = measure()
    if (!m) return
    const y = window.scrollY + m.top + (Math.min(LAST, Math.max(0, i)) + 0.5) * STEP * m.unit
    window.scrollTo({ top: y })
  }

  // one wheel burst, swipe or key press is one step, so u cant skip any
  useEffect(() => {
    let frame = 0
    let prev = NaN
    let quiet = 0
    let owned = false
    let touched = false
    let from: number | null = null
    let ours: boolean | null = null
    let listening = false

    const update = () => {
      frame = 0
      const m = measure()
      if (!m) return
      listen(m.s > -1.2 && m.s < END + 1.2)
      const now = performance.now()
      if (inside(m.s) && !inside(prev) && Math.abs(m.s - prev) < 0.5) {
        held.current = { step: prev < 0 ? 0 : LAST, until: now + QUIET }
        // stops the fling on phones
        if (touched) {
          const html = document.documentElement
          html.style.overflow = 'hidden'
          requestAnimationFrame(() => {
            html.style.overflow = ''
          })
        }
      }
      const h = held.current
      if (h && now > h.until) held.current = null
      else if (h && (!inside(m.s) || stepAt(m.s) !== h.step)) {
        // chrome cant cancel the rest of a burst that started outside, so it gets put back every frame
        h.until = now + QUIET
        go(h.step)
        return
      }
      prev = m.s
      setStep(stepAt(m.s))
      if (holds) {
        target.current = m.s < -EARLY && !calm ? 0 : holds[stepAt(m.s)]
        wake.current()
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    // menu, search and basket scroll themselves
    const elsewhere = (e: Event) => Boolean((e.target as Element).closest?.('dialog'))

    const onWheel = (e: WheelEvent) => {
      const m = measure()
      if (e.ctrlKey || !e.deltaY || !m || elsewhere(e)) return
      touched = false
      const now = performance.now()
      const fresh = now > quiet
      quiet = now + QUIET
      if (held.current && now > held.current.until) held.current = null
      if (held.current) {
        held.current.until = now + QUIET
        if (e.cancelable) e.preventDefault()
        return
      }
      if (fresh) owned = false
      const dir = Math.sign(e.deltaY)
      if (!owned) {
        if (!inside(m.s)) return
        // a burst that started while it moved does nothing, also once it stops
        if (!moving.current) {
          // a new burst at the ends scrolls on, one that already scrolls keeps going
          if (!fresh || leaves(stepAt(m.s), dir)) return
          go(stepAt(m.s) + dir)
        }
        owned = true
      }
      e.preventDefault()
    }
    const onKey = (e: KeyboardEvent) => {
      const down = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)
      const up = e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)
      const el = e.target as Element
      if ((!down && !up) || e.altKey || e.ctrlKey || e.metaKey || elsewhere(e)) return
      if (el.closest?.('input, textarea, select, [contenteditable]') || (e.key === ' ' && el.closest?.('button, a'))) return
      const m = measure()
      const dir = down ? 1 : -1
      if (!m || !inside(m.s) || (leaves(stepAt(m.s), dir) && !moving.current)) return
      e.preventDefault()
      if (!e.repeat && !moving.current) go(stepAt(m.s) + dir)
    }
    const onTouchStart = (e: TouchEvent) => {
      touched = true
      from = e.touches.length === 1 && !elsewhere(e) ? e.touches[0].clientY : null
      ours = null
    }
    const onTouchMove = (e: TouchEvent) => {
      if (from === null) return
      const dy = from - e.touches[0].clientY
      if (ours === null && dy) {
        const m = measure()
        // the last text can be taller than a phone
        const box = (e.target as Element).closest?.('.bouw-tekst')
        ours = Boolean(m && inside(m.s) && (moving.current || !leaves(stepAt(m.s), Math.sign(dy))) && !(box && box.scrollHeight > box.clientHeight + 1))
      }
      if (ours && e.cancelable) e.preventDefault()
    }
    const onTouchEnd = (e: TouchEvent) => {
      const m = measure()
      const dy = from === null ? 0 : from - e.changedTouches[0].clientY
      if (ours && m && Math.abs(dy) > SWIPE && !moving.current) go(stepAt(m.s) + Math.sign(dy))
      from = null
    }

    // these can stop scrolling, so the browser waits for them. only near the stage, the rest of the page scrolls freely
    const listen = (on: boolean) => {
      if (on === listening) return
      listening = on
      if (on) {
        window.addEventListener('wheel', onWheel, { passive: false })
        window.addEventListener('touchmove', onTouchMove, { passive: false })
      } else {
        window.removeEventListener('wheel', onWheel)
        window.removeEventListener('touchmove', onTouchMove)
      }
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('keydown', onKey)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd)
    return () => {
      cancelAnimationFrame(frame)
      listen(false)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [holds, calm])

  useEffect(() => {
    if (text >= 0) setVisits((v) => v.map((n, i) => (i === text ? n + 1 : n)))
  }, [text])

  // tabbing into a hidden step scrolls to it
  const reach = (i: number) => {
    if (i === text) return
    held.current = null
    go(i)
  }

  const label = t('bouw.render', { stap: t(STEPS[step].title).toLowerCase() })

  return (
    <section id="bouw" aria-labelledby="bouw-titel">
      <h2 ref={title} id="bouw-titel" className="heading max-w-[16ch] px-6 pb-10 pt-16 text-[clamp(2.7rem,4.6vw,4.8rem)] lg:px-10 lg:pb-14 lg:pt-24">
        <Rise text={t('bouw.titel')} />
      </h2>
      <div ref={track} className="relative" style={{ height: `${(1 + END) * 100}svh` }}>
        {/* footer links here */}
        <span id="stoffen" className="absolute" style={{ top: `${((STEPS.length - 1) * STEP + 0.1) * 100}svh` }} />
        <div ref={stage} className="sticky top-0 h-lvh overflow-hidden bg-wall lg:top-(--kop) lg:h-[calc(100svh-var(--kop))]">
          {build === null && <BuildDrawing step={step} config={config} />}
          {build && (
            <BuildRender build={build} portrait={portrait} target={target} wake={wake} moving={moving} onStop={setStopped} calm={calm}
              config={config} label={label} />
          )}
          <ol className="pointer-events-none absolute inset-0">
            {STEPS.map((s, i) => (
              <li key={s.key} data-shown aria-current={i === text ? 'step' : undefined} onFocus={() => reach(i)}
                className="bouw-tekst absolute bottom-[calc(100lvh-100dvh)] left-0 right-6 max-h-full overflow-y-auto rounded-tr-[2.5rem] bg-paper px-6 pb-7 pt-6 sm:right-auto sm:w-[30rem] landscape:max-w-[48%] lg:bottom-0 lg:px-10 lg:pb-10 lg:pt-9">
                <h3 className="heading text-[2.4rem] lg:text-[3rem]">
                  <Rise key={visits[i]} text={t(s.title)} />
                </h3>
                <p className="mt-3 max-w-[60ch] text-[1.1rem] leading-snug lg:text-[1.15rem]">{t(s.text)}</p>
                {s.key === 'stof' && <FabricPicker config={config} onMaterial={setMaterial} onColor={setColor} />}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function FabricPicker({ config, onMaterial, onColor }: {
  config: Config
  onMaterial: (id: MaterialId) => void
  onColor: (id: string) => void
}) {
  const { t, pick } = useI18n()
  const color = byId(COLORS, config.color)
  const material = byId(MATERIALS, config.material)

  return (
    <div className="mt-5 lg:mt-7">
      <div role="radiogroup" aria-label={t('stap.stof')} className="grid grid-cols-4 gap-3">
        {MATERIALS.map((m) => (
          <Choice key={m.id} name="bouw-stof" checked={config.material === m.id} onSelect={() => onMaterial(m.id)}>
            <Swatch material={m.id} color={color.id} className="aspect-[3/4] w-full max-lg:aspect-[4/5]" />
            <span className={`mt-2 block text-[13px] leading-tight ${config.material === m.id ? 'font-bold text-ink' : 'text-ink-soft'}`}>
              {pick(m.fabric)}
            </span>
          </Choice>
        ))}
      </div>
      <div role="radiogroup" aria-label={t('stap.kleur')} className="mt-5 flex flex-wrap gap-2.5">
        {COLORS.map((c) => (
          <Choice key={c.id} name="bouw-kleur" checked={config.color === c.id} onSelect={() => onColor(c.id)}>
            <Swatch material={material.id} color={c.id} className="h-10 w-8" />
            <span className="sr-only">{pick(c.label)}</span>
          </Choice>
        ))}
      </div>
      <p className="mt-3 text-[14px] text-ink-soft">
        {pick(material.label)} · {pick(material.fabric).toLowerCase()} · {pick(color.label).toLowerCase()}
      </p>
      <Link to="kiezen" config={config} className="order mt-5 lg:mt-6">
        <span>{t('bouw.verder')}</span>
        <span className="arrow" aria-hidden="true">→</span>
      </Link>
    </div>
  )
}

export const BOX = { cx: 0, cy: -40, w: 380, h: 200 }

// without renders, like the 1 file version
function BuildDrawing({ step, config }: { step: number; config: Config }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const s = STEPS[step]
  const fabric = s.key === 'stof'
  const before = step > 0 ? STEPS[step - 1].show : []
  const added = fabric ? [] : s.show.filter((g) => !before.includes(g))
  const show = Object.fromEntries(GROUPS.map((g) => [g, s.show.includes(g)])) as Record<Group, boolean>

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // free space above or right of the text (30rem)
  const tall = size.h > size.w
  const left = tall ? size.w * 0.06 : Math.min(480, size.w * 0.48) + 24
  const area = tall
    ? { x: left, y: size.h * 0.1, w: size.w * 0.88, h: size.h * 0.4 }
    : { x: left, y: size.h * 0.08, w: size.w * 0.96 - left, h: size.h * 0.6 }
  const scale = Math.min(area.w / BOX.w, area.h / BOX.h)
  const vb = size.w > 0 && size.h > 0 ? {
    x: BOX.cx - (area.x + area.w / 2) / scale,
    y: BOX.cy - (area.y + area.h / 2) / scale,
    w: size.w / scale,
    h: size.h / scale,
  } : null
  const fade = (on: boolean) => ({ opacity: on ? 1 : 0, transition: 'opacity 700ms ease' })

  return (
    <div ref={ref} className="build solid absolute inset-0 bg-surface [--cut:var(--surface)]">
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <defs>
          <FabricTones id="fab-bouw" hex={byId(COLORS, config.color).hex} />
        </defs>
      </svg>
      {vb && (
        <svg className="absolute inset-0 h-full w-full" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} role="img"
          aria-label={t('bouw.beeld', { stap: t(s.title).toLowerCase() })}>
          <g style={fade(fabric)}>
            <rect x={vb.x} y={vb.y} width={vb.w} height={-vb.y} fill="#e8ddcf" />
            <rect x={vb.x} y={0} width={vb.w} height={vb.y + vb.h} fill="#d8c8b4" />
          </g>
          <g style={fade(!fabric)}>
            <g className="ghost">
              <SofaFront config={config} mode="drawing" />
            </g>
            <SofaFront config={config} mode="drawing" animate show={show} highlight={added} />
          </g>
          <g style={fade(fabric)}>
            <SofaFront config={config} mode="room" tone="fab-bouw" />
          </g>
        </svg>
      )}
    </div>
  )
}
