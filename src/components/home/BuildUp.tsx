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

// in screen heights. the camera moves into a step then stops while the text shows
const MOVE = 0.55
const HOLD = 0.45
const STEP = MOVE + HOLD
// longer, thats where u try colours
const END = (STEPS.length - 1) * STEP + 0.8
// text comes just before the camera stops
const LEAD = 0.08

// s: screen heights since the stage stuck. step 0 moves while it scrolls in
function frameAt(s: number, holds: number[]) {
  for (let i = 0; i < holds.length; i++) {
    const stop = i * STEP
    if (s < stop) {
      const from = i ? holds[i - 1] : 0
      return from + Math.min(1, Math.max(0, (s - stop + MOVE) / MOVE)) * (holds[i] - from)
    }
    if (s < stop + HOLD) return holds[i]
  }
  return holds[holds.length - 1]
}

// -1 while the camera moves
function textAt(s: number) {
  const i = Math.min(STEPS.length - 1, Math.max(0, Math.floor((s + LEAD) / STEP)))
  const into = s + LEAD - i * STEP
  return into >= 0 && (into < HOLD + LEAD || i === STEPS.length - 1) ? i : -1
}

function nearAt(s: number) {
  return Math.min(STEPS.length - 1, Math.max(0, Math.round((s - HOLD / 2) / STEP)))
}

export function BuildUp() {
  const { t } = useI18n()
  const title = useReveal<HTMLHeadingElement>()
  const portrait = usePortrait()
  const build = useBuild(portrait)
  const [material, setMaterial] = useState<MaterialId>('luxe')
  const [color, setColor] = useState('wijnrood')
  const [text, setText] = useState(-1)
  const [near, setNear] = useState(0)
  // so a title rises again every time its step comes back
  const [visits, setVisits] = useState(() => STEPS.map(() => 0))
  const [calm] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const target = useRef(0)
  const wake = useRef(() => {})
  const config: Config = { ...LOUNGE, material, color }
  const holds = build?.holds

  const measure = () => {
    const el = track.current
    const st = stage.current
    if (!el || !st) return null
    const unit = el.offsetHeight / (1 + END)
    const top = el.getBoundingClientRect().top - parseFloat(getComputedStyle(st).top)
    return { s: -top / unit, unit, top }
  }

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const m = measure()
      if (!m) return
      setText(textAt(m.s))
      setNear(nearAt(m.s))
      if (holds) {
        target.current = calm ? holds[nearAt(m.s)] : frameAt(m.s, holds)
        wake.current()
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [holds, calm])

  useEffect(() => {
    if (text >= 0) setVisits((v) => v.map((n, i) => (i === text ? n + 1 : n)))
  }, [text])

  // tabbing into a hidden step scrolls to it
  const reach = (i: number) => {
    const m = measure()
    if (!m || i === text) return
    window.scrollTo({ top: window.scrollY + m.top + (i * STEP + HOLD / 2) * m.unit })
  }

  const label = t('bouw.render', { stap: t(STEPS[near].title).toLowerCase() })

  return (
    <section id="bouw" aria-labelledby="bouw-titel">
      <h2 ref={title} id="bouw-titel" className="heading max-w-[16ch] px-6 pb-10 pt-16 text-[clamp(2.7rem,4.6vw,4.8rem)] lg:px-10 lg:pb-14 lg:pt-24">
        <Rise text={t('bouw.titel')} />
      </h2>
      <div ref={track} className="relative" style={{ height: `${(1 + END) * 100}svh` }}>
        {/* footer links here */}
        <span id="stoffen" className="absolute" style={{ top: `${((STEPS.length - 1) * STEP + 0.1) * 100}svh` }} />
        <div ref={stage} className="sticky top-0 h-lvh overflow-hidden bg-wall lg:top-16 lg:h-[calc(100svh-4rem)]">
          {build === null && <BuildDrawing step={near} config={config} />}
          {build && (
            <BuildRender build={build} portrait={portrait} target={target} wake={wake} calm={calm} config={config} label={label} />
          )}
          <ol className="pointer-events-none absolute inset-0">
            {STEPS.map((s, i) => (
              <li key={s.key} data-shown={i === text ? '' : undefined} aria-current={i === text ? 'step' : undefined} style={{ opacity: i === text ? 1 : 0 }} onFocus={() => reach(i)}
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
