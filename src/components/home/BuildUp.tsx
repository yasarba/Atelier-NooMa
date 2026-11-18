import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { COLORS, MATERIALS, PRESETS, byId } from '../../data/sofa'
import { usePortrait } from '../../hooks/usePortrait'
import { useI18n, type Key } from '../../lib/i18n'
import { prefersReducedMotion } from '../../lib/motion'
import type { ColorId, Config, MaterialId } from '../../types'
import { Choice, Swatch } from '../Configurator'
import { FabricTones } from '../FabricDefs'
import { Link } from '../Link'
import { Rise } from '../Rise'
import { SofaFront, type Highlight } from '../SofaFront'
import { BuildRender, useBuild } from './BuildRender'

type Group = Exclude<Highlight, null>
type StepKey = 'base' | 'seats' | 'sides' | 'stool' | 'fabric'

export const LOUNGE = byId(PRESETS, 'lounge').modules

const STEPS: { key: StepKey; title: Key; text: Key; show: Group[] }[] = [
  { key: 'base', title: 'build.base', text: 'build.base.text', show: [] },
  { key: 'seats', title: 'build.seats', text: 'build.seats.text', show: ['seats'] },
  { key: 'sides', title: 'build.sides', text: 'build.sides.text', show: ['seats', 'left', 'right'] },
  { key: 'stool', title: 'build.stool', text: 'build.stool.text', show: ['seats', 'left', 'right', 'stool'] },
  { key: 'fabric', title: 'build.fabric', text: 'build.fabric.text', show: ['seats', 'left', 'right', 'stool'] },
]

const GROUPS: Group[] = ['seats', 'left', 'right', 'stool']
const LAST = STEPS.length - 1

export function BuildUp() {
  const { t } = useI18n()
  const portrait = usePortrait()
  const build = useBuild(portrait)
  const [material, setMaterial] = useState<MaterialId>('luxury')
  const [color, setColor] = useState<ColorId>('wine-red')
  const [step, setStep] = useState(0)
  const [stopped, setStopped] = useState(-1)
  const [visits, setVisits] = useState(() => STEPS.map(() => 0))
  const [calm] = useState(prefersReducedMotion)
  const target = useRef(0)
  const wake = useRef(() => {})
  const moving = useRef(false)
  const config: Config = { ...LOUNGE, material, color }
  const holds = build?.holds
  const text = build ? stopped : step

  useEffect(() => {
    if (!holds) return
    target.current = holds[step]
    wake.current()
  }, [holds, step])

  // a stop's title rises again on every visit, so each new stop counts one more visit
  const [countedText, setCountedText] = useState<number | null>(null)
  if (text !== countedText) {
    setCountedText(text)
    if (text >= 0) setVisits((counts) => counts.map((count, i) => (i === text ? count + 1 : count)))
  }

  const selectStep = (i: number) => {
    const next = i > LAST ? 0 : Math.max(0, i)
    setStep(next)
    if (holds) {
      target.current = holds[next]
      wake.current()
    }
  }

  const label = t('build.render', { step: t(STEPS[step].title).toLowerCase() })

  return (
    <section
      id="build"
      aria-labelledby="build-title"
      className="relative isolate flex min-h-[calc(100svh-var(--header-height))] flex-col overflow-hidden bg-wall lg:min-h-[calc(140svh-var(--header-height))]"
    >
      <header className="relative z-10 shrink-0 bg-paper px-6 pb-10 pt-16 lg:px-10 lg:pb-14 lg:pt-24">
        <h2 id="build-title" data-shown className="heading max-w-[16ch] text-[clamp(2.7rem,4.6vw,4.8rem)]">
          <Rise text={t('build.title')} />
        </h2>
      </header>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {build === null && <BuildDrawing step={step} config={config} />}
        {build && (
          <BuildRender
            build={build}
            portrait={portrait}
            target={target}
            wake={wake}
            moving={moving}
            onStop={setStopped}
            calm={calm}
            config={config}
            label={label}
          />
        )}
        <ol className="pointer-events-none absolute inset-0">
          {STEPS.map((buildStep, i) => (
            <li
              key={buildStep.key}
              id={buildStep.key === 'fabric' ? 'fabrics' : undefined}
              data-shown
              aria-current={i === text ? 'step' : undefined}
              className="build-text absolute bottom-3 left-3 right-[5.75rem] max-h-[calc(100%-1.5rem)] overflow-y-auto rounded-tr-[2rem] bg-paper px-4 pb-4 pt-4 sm:bottom-6 sm:left-8 sm:right-auto sm:w-[30rem] sm:max-h-[calc(100%-3rem)] sm:px-6 sm:pb-7 sm:pt-6 lg:bottom-8 lg:left-10 lg:px-8 lg:pb-8 lg:pt-7"
            >
              <h3 className="heading text-[2rem] sm:text-[2.4rem] lg:text-[3rem]">
                <Rise key={visits[i]} text={t(buildStep.title)} />
              </h3>
              <p className="mt-2 max-w-[60ch] text-[1rem] leading-snug sm:mt-3 sm:text-[1.1rem] lg:text-[1.15rem]">
                {t(buildStep.text)}
              </p>
              {buildStep.key === 'fabric' && (
                <FabricPicker config={config} onMaterial={setMaterial} onColor={setColor} />
              )}
            </li>
          ))}
        </ol>
        <div
          role="group"
          aria-label={t('build.controls')}
          className="pointer-events-none absolute inset-x-14 top-[35%] z-20 flex -translate-y-1/2 items-center justify-between sm:inset-x-18 lg:inset-x-22"
        >
          <button
            type="button"
            aria-label={t('build.previous')}
            disabled={step === 0}
            onClick={() => selectStep(step - 1)}
            className="pointer-events-auto grid size-16 place-items-center rounded-full bg-[rgb(31_28_25/0.4)] text-white transition-colors hover:bg-[rgb(31_28_25/0.6)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-9 fill-none stroke-current stroke-[2]">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={t('build.next')}
            onClick={() => selectStep(step + 1)}
            className="pointer-events-auto grid size-16 place-items-center rounded-full bg-[rgb(31_28_25/0.4)] text-white transition-colors hover:bg-[rgb(31_28_25/0.6)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-9 fill-none stroke-current stroke-[2]">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
        <span
          aria-live="polite"
          className="pointer-events-none absolute bottom-5 right-5 z-20 text-sm font-bold tabular-nums text-white [filter:drop-shadow(0_1px_4px_rgb(0_0_0/0.75))] sm:bottom-7 sm:right-8"
        >
          {String(step + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}
        </span>
      </div>
    </section>
  )
}

function FabricPicker({
  config,
  onMaterial,
  onColor,
}: {
  config: Config
  onMaterial: (id: MaterialId) => void
  onColor: (id: ColorId) => void
}) {
  const { t, pick } = useI18n()
  const color = byId(COLORS, config.color)
  const material = byId(MATERIALS, config.material)

  return (
    <div className="mt-4 sm:mt-5 lg:mt-7">
      <div role="radiogroup" aria-label={t('step.fabric')} className="grid grid-cols-4 gap-2 sm:gap-3">
        {MATERIALS.map((materialOption) => (
          <Choice
            key={materialOption.id}
            name="build-fabric"
            checked={config.material === materialOption.id}
            onSelect={() => onMaterial(materialOption.id)}
          >
            <Swatch material={materialOption.id} color={color.id} className="aspect-[3/4] w-full max-lg:aspect-[4/5]" />
            <span
              className={`mt-2 block text-[13px] leading-tight ${config.material === materialOption.id ? 'font-bold text-ink' : 'text-ink-soft'}`}
            >
              {pick(materialOption.fabric)}
            </span>
          </Choice>
        ))}
      </div>
      <div role="radiogroup" aria-label={t('step.color')} className="mt-4 flex flex-wrap gap-2.5 sm:mt-5">
        {COLORS.map((colorOption) => (
          <Choice
            key={colorOption.id}
            name="build-color"
            checked={config.color === colorOption.id}
            onSelect={() => onColor(colorOption.id)}
          >
            <Swatch material={material.id} color={colorOption.id} className="h-10 w-8" />
            <span className="sr-only">{pick(colorOption.label)}</span>
          </Choice>
        ))}
      </div>
      <p className="mt-2 text-[14px] text-ink-soft sm:mt-3">
        {pick(material.label)} · {pick(material.fabric).toLowerCase()} · {pick(color.label).toLowerCase()}
      </p>
      <Link to="configurator" config={config} className="order mt-4 sm:mt-5 lg:mt-6">
        <span>{t('build.continue')}</span>
        <span className="arrow" aria-hidden="true">
          →
        </span>
      </Link>
    </div>
  )
}

export const BOX = { cx: 0, cy: -40, width: 380, height: 200 }

// where the drawing goes when there are no renders, in parts of the frame
const DRAWING_AREA = {
  portrait: { x: 0.06, y: 0.1, width: 0.88, height: 0.4 },
  landscape: { y: 0.08, right: 0.96, height: 0.6 },
}
// the text column next to it on wide screens, in px
const TEXT_COLUMN = { maxWidth: 480, share: 0.48, gap: 24 }

function BuildDrawing({ step, config }: { step: number; config: Config }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const current = STEPS[step]
  const fabric = current.key === 'fabric'
  const before = step > 0 ? STEPS[step - 1].show : []
  const added = fabric ? [] : current.show.filter((group) => !before.includes(group))
  const show = Object.fromEntries(GROUPS.map((group) => [group, current.show.includes(group)])) as Record<
    Group,
    boolean
  >

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height }),
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const tall = size.height > size.width
  const left = tall
    ? size.width * DRAWING_AREA.portrait.x
    : Math.min(TEXT_COLUMN.maxWidth, size.width * TEXT_COLUMN.share) + TEXT_COLUMN.gap
  const area = tall
    ? {
        x: left,
        y: size.height * DRAWING_AREA.portrait.y,
        width: size.width * DRAWING_AREA.portrait.width,
        height: size.height * DRAWING_AREA.portrait.height,
      }
    : {
        x: left,
        y: size.height * DRAWING_AREA.landscape.y,
        width: size.width * DRAWING_AREA.landscape.right - left,
        height: size.height * DRAWING_AREA.landscape.height,
      }
  const scale = Math.min(area.width / BOX.width, area.height / BOX.height)
  const viewBox =
    size.width > 0 && size.height > 0
      ? {
          x: BOX.cx - (area.x + area.width / 2) / scale,
          y: BOX.cy - (area.y + area.height / 2) / scale,
          width: size.width / scale,
          height: size.height / scale,
        }
      : null
  const fade = (on: boolean) => ({ opacity: on ? 1 : 0, transition: 'opacity 700ms ease' })

  return (
    <div ref={ref} className="build solid absolute inset-0 bg-surface [--cut:var(--surface)]">
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <defs>
          <FabricTones id="fab-build" hex={byId(COLORS, config.color).hex} />
        </defs>
      </svg>
      {viewBox && (
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
          role="img"
          aria-label={t('build.image', { step: t(current.title).toLowerCase() })}
        >
          <g style={fade(fabric)}>
            <rect x={viewBox.x} y={viewBox.y} width={viewBox.width} height={-viewBox.y} fill="#e8ddcf" />
            <rect x={viewBox.x} y={0} width={viewBox.width} height={viewBox.y + viewBox.height} fill="#d8c8b4" />
          </g>
          <g style={fade(!fabric)}>
            <g className="ghost">
              <SofaFront config={config} mode="drawing" />
            </g>
            <SofaFront config={config} mode="drawing" animate show={show} highlight={added} />
          </g>
          <g style={fade(fabric)}>
            <SofaFront config={config} mode="room" tone="fab-build" />
          </g>
        </svg>
      )}
    </div>
  )
}
