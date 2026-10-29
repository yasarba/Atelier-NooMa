import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { COLORS, MATERIALS, PRESETS, byId } from '../../data/sofa'
import { DEFAULT_INTERIOR } from '../../lib/config'
import { useI18n, type Key } from '../../lib/i18n'
import { useReveal } from '../../lib/useReveal'
import type { Config, MaterialId } from '../../types'
import { Choice, Swatch } from '../Configurator'
import { FabricTones } from '../FabricDefs'
import { Link } from '../Link'
import { RenderedSofa } from '../Render'
import { Rise } from '../Rise'
import { SofaFront, type Highlight } from '../SofaFront'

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

export function BuildUp() {
  const { t } = useI18n()
  const title = useReveal<HTMLHeadingElement>()
  const [step, setStep] = useState(0)
  const [material, setMaterial] = useState<MaterialId>('luxe')
  const [color, setColor] = useState('wijnrood')
  const items = useRef<(HTMLLIElement | null)[]>([])
  const config: Config = { ...LOUNGE, material, color }

  useEffect(() => {
    // checked on scroll, not an observer: its band could touch two steps and fast scrolling left the drawing on the old one
    const wide = window.matchMedia('(min-width: 1024px)')
    let frame = 0
    const update = () => {
      frame = 0
      // lower on phones, the drawing covers the top half
      const line = window.innerHeight * (wide.matches ? 0.5 : 0.69)
      const i = items.current.findIndex((el) => {
        const r = el?.getBoundingClientRect()
        return r && r.top <= line && r.bottom > line
      })
      if (i >= 0) setStep(i)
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
  }, [])

  return (
    <section id="bouw" aria-labelledby="bouw-titel">
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <defs>
          <FabricTones id="fab-bouw" hex={byId(COLORS, color).hex} />
        </defs>
      </svg>
      <h2 ref={title} id="bouw-titel" className="heading max-w-[16ch] px-6 pb-10 pt-16 text-[clamp(2.7rem,4.6vw,4.8rem)] lg:px-10 lg:pb-14 lg:pt-24">
        <Rise text={t('bouw.titel')} />
      </h2>
      <div className="lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(24rem,1fr)]">
        <div className="sticky top-(--kop) z-10 h-[46svh] bg-surface transition-[top] duration-300 motion-reduce:transition-none lg:h-[calc(100svh-4rem)]">
          <BuildStage step={step} config={config} />
        </div>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.key} ref={(el) => { items.current[i] = el }}
              aria-current={i === step ? 'step' : undefined}
              className="flex min-h-[68svh] flex-col justify-center py-14 pr-6 lg:min-h-[82svh] lg:pr-10">
              {/* the arch from the logo on its side: comes out of the left edge, round right after the title */}
              <h3 className="heading self-start rounded-r-full bg-surface py-3 pl-6 pr-10 text-[2.5rem] lg:pl-10 lg:pr-14 lg:text-[3rem]">
                {t(s.title)}
              </h3>
              <div className="pl-6 lg:pl-10">
                <p className="mt-5 max-w-[60ch] text-[1.15rem] leading-snug">{t(s.text)}</p>
                {s.key === 'stof' && (
                  <FabricPicker config={config} onMaterial={setMaterial} onColor={setColor} />
                )}
              </div>
            </li>
          ))}
        </ol>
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
    <div className="mt-7 max-w-[26rem]">
      <div role="radiogroup" aria-label={t('stap.stof')} className="grid grid-cols-4 gap-3">
        {MATERIALS.map((m) => (
          <Choice key={m.id} name="bouw-stof" checked={config.material === m.id} onSelect={() => onMaterial(m.id)}>
            <Swatch material={m.id} color={color.id} className="aspect-[3/4] w-full" />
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
      <Link to="kiezen" config={config} className="order mt-6">
        <span>{t('bouw.verder')}</span>
        <span className="arrow" aria-hidden="true">→</span>
      </Link>
    </div>
  )
}

export const BOX = { cx: 0, cy: -40, w: 380, h: 200 }

function BuildStage({ step, config }: { step: number; config: Config }) {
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

  const scale = Math.min(size.w / BOX.w, size.h / BOX.h)
  const vb = size.w > 0 && size.h > 0 ? {
    x: BOX.cx - size.w / scale / 2,
    y: BOX.cy - size.h / scale / 2,
    w: size.w / scale,
    h: size.h / scale,
  } : null
  const fade = (on: boolean) => ({ opacity: on ? 1 : 0, transition: 'opacity 700ms ease' })

  return (
    <div ref={ref} className="build solid relative h-full overflow-hidden [--cut:var(--surface)]">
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
      <div className="absolute inset-0" style={fade(fabric)} aria-hidden={!fabric}>
        <RenderedSofa interior={DEFAULT_INTERIOR} config={config} frame={size} label={t('bouw.beeld', { stap: t(s.title).toLowerCase() })} />
      </div>
    </div>
  )
}
