import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { COLORS, ENDS, MATERIALS, PRESETS, SEATS, byId } from '../../data/sofa'
import { DEFAULT_INTERIOR } from '../../lib/config'
import { useI18n, type Key } from '../../lib/i18n'
import { priceLines, type LineKey } from '../../lib/pricing'
import type { Config, MaterialId } from '../../types'
import { Choice, Swatch } from '../Configurator'
import { FrontDims } from '../Dimensions'
import { FabricTones } from '../FabricDefs'
import { Link } from '../Link'
import { useTweened } from '../Price'
import { RenderedSofa } from '../Render'
import { SofaFront, type Highlight } from '../SofaFront'

type Group = Exclude<Highlight, null>
type StepKey = 'onderstel' | 'zit' | 'zijkant' | 'voetenbank' | 'stof'

export const LOUNGE = byId(PRESETS, 'lounge').modules

const STEPS: { key: StepKey; title: Key; text: Key; show: Group[]; lines: LineKey[] }[] = [
  { key: 'onderstel', title: 'bouw.onderstel', text: 'bouw.onderstel.tekst', show: [], lines: ['base'] },
  { key: 'zit', title: 'bouw.zit', text: 'bouw.zit.tekst', show: ['seats'], lines: ['seats'] },
  { key: 'zijkant', title: 'bouw.zijkant', text: 'bouw.zijkant.tekst', show: ['seats', 'left', 'right'], lines: ['left', 'right'] },
  { key: 'voetenbank', title: 'bouw.voetenbank', text: 'bouw.voetenbank.tekst', show: ['seats', 'left', 'right', 'stool'], lines: ['stool'] },
  { key: 'stof', title: 'bouw.stof', text: 'bouw.stof.tekst', show: ['seats', 'left', 'right', 'stool'], lines: ['fabric'] },
]

const GROUPS: Group[] = ['seats', 'left', 'right', 'stool']

function priceSoFar(config: Config, step: number) {
  const keys = new Set(STEPS.slice(0, step + 1).flatMap((s) => s.lines))
  return priceLines(config).filter((line) => keys.has(line.key)).reduce((sum, line) => sum + line.amount, 0)
}

export function BuildUp() {
  const { t } = useI18n()
  const [step, setStep] = useState(0)
  const [material, setMaterial] = useState<MaterialId>('luxe')
  const [color, setColor] = useState('wijnrood')
  const items = useRef<(HTMLLIElement | null)[]>([])
  const config: Config = { ...LOUNGE, material, color }

  useEffect(() => {
    // lower on phones, the drawing covers the top half
    const wide = window.matchMedia('(min-width: 1024px)').matches
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setStep(Number((entry.target as HTMLElement).dataset.step))
        }
      },
      { rootMargin: wide ? '-45% 0px -45% 0px' : '-64% 0px -26% 0px' },
    )
    for (const el of items.current) if (el) observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section id="bouw" aria-labelledby="bouw-titel" className="border-t border-line">
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <defs>
          <FabricTones id="fab-bouw" hex={byId(COLORS, color).hex} />
        </defs>
      </svg>
      <h2 id="bouw-titel" className="heading max-w-[16ch] px-6 pb-10 pt-16 text-[clamp(2.7rem,4.6vw,4.8rem)] lg:px-10 lg:pb-14 lg:pt-24">
        {t('bouw.titel')}
      </h2>
      <div className="lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(24rem,1fr)]">
        <div className="sticky top-0 z-10 h-[46svh] border-y border-line bg-paper lg:top-16 lg:h-[calc(100svh-4rem)]">
          <BuildStage step={step} config={config} />
        </div>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.key} ref={(el) => { items.current[i] = el }} data-step={i}
              aria-current={i === step ? 'step' : undefined}
              className="flex min-h-[68svh] flex-col justify-center px-6 py-14 lg:min-h-[82svh] lg:px-10">
              <div className={`border-t-2 pt-6 transition-colors duration-500 ${i === step ? 'border-accent' : 'border-line'}`}>
                <h3 className="heading text-[2.5rem] lg:text-[3rem]">{t(s.title)}</h3>
                <p className="mt-3 max-w-[32ch] text-[1.15rem] leading-snug">{t(s.text)}</p>
                <StepPrice step={i} config={config} />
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

function StepPrice({ step, config }: { step: number; config: Config }) {
  const { t, pick, money } = useI18n()
  const s = STEPS[step]
  const material = byId(MATERIALS, config.material)
  const label: Record<LineKey, string> = {
    base: t('regel.base'),
    seats: t('regel.seats', { zit: pick(byId(SEATS, config.seats).label) }),
    left: t('regel.left', { deel: pick(byId(ENDS, config.left).label) }),
    right: t('regel.right', { deel: pick(byId(ENDS, config.right).label) }),
    stool: t('regel.stool'),
    fabric: t('regel.fabric', { stof: pick(material.label).toLowerCase(), pct: Math.round((material.factor - 1) * 100) }),
  }
  const lines = priceLines(config).filter((line) => s.lines.includes(line.key))
  const last = s.key === 'stof'

  return (
    <dl className="mt-6 max-w-[26rem] text-[15px] tabular-nums">
      {lines.map((line) => (
        <div key={line.key} className="flex justify-between gap-4 border-b border-line py-2">
          <dt className="text-ink-soft">{label[line.key]}</dt>
          <dd>{money(line.amount)}</dd>
        </div>
      ))}
      {last && lines.length === 0 && (
        <div className="flex justify-between gap-4 border-b border-line py-2">
          <dt className="text-ink-soft">{t('stap.stof')} {pick(material.label).toLowerCase()}</dt>
          <dd>{t('optie.geenmeerprijs')}</dd>
        </div>
      )}
      {last && (
        <div className="flex justify-between gap-4 py-2.5 font-bold">
          <dt>{t('prijs.totaal')}</dt>
          <dd>{money(priceSoFar(config, step))}</dd>
        </div>
      )}
    </dl>
  )
}

function FabricPicker({ config, onMaterial, onColor }: {
  config: Config
  onMaterial: (id: MaterialId) => void
  onColor: (id: string) => void
}) {
  const { t, pick, money } = useI18n()
  const color = byId(COLORS, config.color)
  const material = byId(MATERIALS, config.material)

  return (
    <div className="mt-7 max-w-[26rem]">
      <div role="radiogroup" aria-label={t('stap.stof')} className="grid grid-cols-4 gap-3">
        {MATERIALS.map((m) => (
          <Choice key={m.id} name="bouw-stof" checked={config.material === m.id} onSelect={() => onMaterial(m.id)}>
            <Swatch material={m.id} color={color.id} className="aspect-[3/4] w-full" />
            <span className={`mt-2 block border-t-2 pt-1.5 text-[13px] leading-tight transition-colors ${config.material === m.id ? 'border-accent font-bold text-ink' : 'border-line text-ink-soft'}`}>
              {pick(m.fabric)}
            </span>
          </Choice>
        ))}
      </div>
      <div role="radiogroup" aria-label={t('stap.kleur')} className="mt-5 flex flex-wrap gap-2.5">
        {COLORS.map((c) => (
          <Choice key={c.id} name="bouw-kleur" checked={config.color === c.id} onSelect={() => onColor(c.id)}>
            <span className={`block border-b-2 pb-1 transition-colors ${config.color === c.id ? 'border-accent' : 'border-transparent'}`}>
              <Swatch material={material.id} color={c.id} className="h-10 w-8" />
            </span>
            <span className="sr-only">{pick(c.label)}</span>
          </Choice>
        ))}
      </div>
      <p className="mt-3 text-[14px] text-ink-soft">
        {pick(material.label)} · {pick(material.fabric).toLowerCase()} · {pick(color.label).toLowerCase()}
      </p>
      <Link to="kiezen" config={config} className="order mt-6">
        <span className="flex items-center gap-3">
          {t('bouw.verder')}
          <span className="arrow" aria-hidden="true">→</span>
        </span>
        <span className="order-price">{money(priceSoFar(config, STEPS.length - 1))}</span>
      </Link>
    </div>
  )
}

export const BOX = { cx: 0, cy: -40, w: 380, h: 200 }

function BuildStage({ step, config }: { step: number; config: Config }) {
  const { t, money } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const s = STEPS[step]
  const fabric = s.key === 'stof'
  const before = step > 0 ? STEPS[step - 1].show : []
  const added = fabric ? [] : s.show.filter((g) => !before.includes(g))
  const show = Object.fromEntries(GROUPS.map((g) => [g, s.show.includes(g)])) as Record<Group, boolean>
  const shown = useTweened(priceSoFar(config, step))

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const top = 72
  const scale = Math.min(size.w / BOX.w, (size.h - top) / BOX.h)
  const vb = size.w > 0 && size.h > top ? {
    x: BOX.cx - size.w / scale / 2,
    y: BOX.cy - (top + (size.h - top) / 2) / scale,
    w: size.w / scale,
    h: size.h / scale,
  } : null
  const fade = (on: boolean) => ({ opacity: on ? 1 : 0, transition: 'opacity 700ms ease' })

  return (
    <div ref={ref} className="build relative h-full overflow-hidden">
      {vb && (
        <svg className="absolute inset-0 h-full w-full" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} role="img"
          aria-label={t('bouw.beeld', { stap: t(s.title).toLowerCase() })}>
          <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="url(#grid-50)" />
          <g style={fade(fabric)}>
            <rect x={vb.x} y={vb.y} width={vb.w} height={-vb.y} fill="#e8ddcf" />
            <rect x={vb.x} y={0} width={vb.w} height={vb.y + vb.h} fill="#d8c8b4" />
          </g>
          <g style={fade(!fabric)}>
            <line className="ln-floor" x1={vb.x} x2={vb.x + vb.w} y1={0} y2={0} vectorEffect="non-scaling-stroke" />
            <g className="ghost">
              <SofaFront config={config} mode="drawing" />
            </g>
            <SofaFront config={config} mode="drawing" animate show={show} highlight={added} />
            <FrontDims config={config} k={1 / scale} />
          </g>
          <g style={fade(fabric)}>
            <SofaFront config={config} mode="room" tone="fab-bouw" />
          </g>
        </svg>
      )}
      <div className="absolute inset-0" style={fade(fabric)} aria-hidden={!fabric}>
        <RenderedSofa interior={DEFAULT_INTERIOR} config={config} frame={size} label={t('bouw.beeld', { stap: t(s.title).toLowerCase() })} />
      </div>
      <div className="absolute right-5 top-5 text-right lg:right-8 lg:top-6" aria-hidden="true">
        <p className="text-[13px] text-ink-soft">{fabric ? t('prijs.totaal') : t('bouw.tot')}</p>
        <p className="mt-1 text-[1.7rem] font-extrabold leading-none tabular-nums">{money(shown)}</p>
      </div>
    </div>
  )
}
