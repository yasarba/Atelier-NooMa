import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { COLORS, ENDS, MATERIALS, PRESETS, PRODUCT_NAME, SEATS, byId } from '../data/sofa'
import { useBasket } from '../hooks/useBasket'
import { accentFrom } from '../lib/color'
import { DESIGN_KEYS, rememberDesign, isSameModules, type HouseStyle } from '../lib/config'
import { SIZES, formatSize, getEndWidth, measureSofa } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import { monthlyPrice, priceLines, rentShare, totalPrice } from '../lib/pricing'
import { useNav, usePageState } from '../lib/route'
import { rememberViewed } from '../lib/shop'
import type { ColorId, Config, EndId, MaterialId, Modules } from '../types'
import { LOOK } from './home/Layouts'
import { PlusIcon } from './Icon'
import { Link } from './Link'
import { PageTitle } from './PageTitle'
import { MobileBar, Summary } from './Price'
import { Thumb, type Highlight } from './SofaFront'
import { Stage } from './Stage'

// same hexes as neutral in index.css
const NEUTRAL_COLORS = { paper: '#f4f0ea', surface: '#e9e3da', ink: '#1f1c19' }
const NEUTRAL_STYLES: HouseStyle[] = ['neutral', 'rust', 'blue', 'olive']
const RENT_MONTHS = 12
// counts as viewed after this long, not on every click
const VIEWED_AFTER_MS = 1500

// the sofa colour as accent, only on this page so the header keeps the house one
function accentFor(style: HouseStyle, colorId: ColorId) {
  if (!NEUTRAL_STYLES.includes(style)) return undefined
  return { '--accent': accentFrom(byId(COLORS, colorId).hex, NEUTRAL_COLORS) } as CSSProperties
}

export function ConfiguratorPage({ room }: { room: string }) {
  const { t, pick, money } = useI18n()
  const { config, style, renting, update: updatePageState } = usePageState()
  const { add } = useBasket()
  const { go, linkTarget } = useNav()
  const [params] = useSearchParams()
  // a url without the whole design gets one, so sharing the url shares the sofa
  const hasFullDesign = DESIGN_KEYS.every((key) => params.has(key))
  const rent = renting ? { months: RENT_MONTHS, onRent: () => go('rent') } : undefined
  const updateDesign = (patch: Partial<Config>) => updatePageState({ config: { ...config, ...patch } })
  const addToBasket = () => add(config)
  const price = rent
    ? `${money(monthlyPrice(config, rentShare(rent.months)))} ${t('rent.perMonth')}`
    : money(totalPrice(config))

  // other pages start from this design
  useEffect(() => rememberDesign(config), [config])

  useEffect(() => {
    const timer = window.setTimeout(() => rememberViewed(config), VIEWED_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [config])

  return (
    <div style={accentFor(style, config.color)} className="contents">
      {!hasFullDesign && <Navigate replace to={linkTarget('configurator', { rent: renting })} />}
      <PageTitle name={pick(PRODUCT_NAME)} />
      <main className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(26rem,32rem)]">
        <div className="sticky top-(--header-height) z-20 h-[46svh] min-h-72 transition-[top] duration-300 motion-reduce:transition-none lg:h-[calc(100svh-var(--header-height))]">
          <Stage config={config} room={room} />
        </div>
        <div>
          <Intro />
          <Presets config={config} onPick={updateDesign} />
          <Steps config={config} update={updateDesign} />
          <Breakdown config={config} />
          <Summary config={config} onAdd={addToBasket} renting={rent} />
          <MobileBar config={config} onAdd={addToBasket} renting={rent} />
        </div>
      </main>
      <p className="sr-only" aria-live="polite">
        {t('price.total')} {price}
      </p>
    </div>
  )
}

export function Intro() {
  const { t, pick } = useI18n()
  const facts: [string, string][] = [
    [t('fact.base'), t('fact.base.text')],
    [t('fact.delivery'), t('fact.delivery.text')],
    [t('fact.fabric'), t('fact.fabric.text')],
  ]
  return (
    <section className="px-6 pb-10 pt-9 lg:px-10 lg:pt-12">
      <p className="text-[14px] text-ink-soft">{t('intro.type')}</p>
      <h1 className="heading mt-1 text-[4.4rem] lg:text-[5.75rem]">{pick(PRODUCT_NAME)}</h1>
      <p className="mt-5 max-w-[60ch] text-[1.2rem] leading-snug">{t('intro.lead')}</p>
      <dl className="mt-8 bg-surface px-4 py-2 text-[15px]">
        {facts.map(([term, text]) => (
          <div key={term} className="grid grid-cols-[7rem_1fr] gap-4 py-2">
            <dt className="font-bold">{term}</dt>
            <dd className="text-ink-soft">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function Caption({
  selected,
  title,
  meta,
  note,
}: {
  selected: boolean
  title: string
  meta?: string
  note?: string
}) {
  return (
    <span className="mt-3 block">
      <span className={`block leading-tight text-ink ${selected ? 'font-bold' : ''}`}>{title}</span>
      {meta && <span className="mt-0.5 block text-[13.5px] leading-snug text-ink-soft">{meta}</span>}
      {note && (
        <span className={`mt-0.5 block text-[13.5px] tabular-nums ${selected ? 'text-accent' : 'text-ink-soft'}`}>
          {note}
        </span>
      )}
    </span>
  )
}

export function Presets({ config, onPick }: { config: Config; onPick: (modules: Modules) => void }) {
  const { t, pick, money } = useI18n()
  return (
    <section aria-labelledby="presets-title" className="px-6 py-9 lg:px-10">
      <h2 id="presets-title" className="heading text-[2rem]">
        {t('presets.title')}
      </h2>
      <p className="mt-2 text-[15px] text-ink-soft">{t('presets.sub')}</p>
      <div className="mt-6 grid grid-cols-3 gap-4 lg:gap-6">
        {PRESETS.map((preset) => {
          const active = isSameModules(config, preset.modules)
          const from = totalPrice({ ...config, ...preset.modules, material: 'basic' })
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => onPick(preset.modules)}
              className="choice group -m-2 p-2 text-left aria-pressed:bg-chosen"
            >
              <PresetImage id={preset.id} config={{ ...config, ...preset.modules }} />
              <Caption selected={active} title={pick(preset.label)} note={t('presets.from', { price: money(from) })} />
            </button>
          )
        })}
      </div>
    </section>
  )
}

function PresetImage({ id, config }: { id: string; config: Config }) {
  const [drawn, setDrawn] = useState(false)
  if (drawn) {
    return (
      <span className="block aspect-[5/2] w-full">
        <Thumb config={config} />
      </span>
    )
  }
  return (
    <span className="arch block aspect-[4/5] w-full overflow-hidden" style={{ background: LOOK[id].wall }}>
      <img
        src={`./renders/layouts/${id}.webp`}
        alt=""
        loading="lazy"
        draggable={false}
        onError={() => setDrawn(true)}
        className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      />
    </span>
  )
}

export function Step({
  name,
  title,
  question,
  value,
  children,
}: {
  name: string
  title: string
  question: string
  value: string
  children: ReactNode
}) {
  const id = `step-${name}`
  return (
    <section className="px-6 py-9 lg:px-10">
      <div className="flex items-baseline gap-3">
        <h2 id={id} className="heading text-[2rem]">
          {title}
        </h2>
        <span className="ml-auto text-right text-[15px] font-bold">{value}</span>
      </div>
      <p className="mt-2 text-[15px] text-ink-soft">{question}</p>
      <div role="radiogroup" aria-labelledby={id} className="mt-6">
        {children}
      </div>
    </section>
  )
}

// no fade on the block, it lagged behind the bold text and flashed on fast clicks
export function Choice({
  name,
  checked,
  onSelect,
  children,
}: {
  name: string
  checked: boolean
  onSelect: () => void
  children: ReactNode
}) {
  return (
    <label className="choice block cursor-pointer">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span className="-m-2 block p-2 outline-offset-2 peer-checked:bg-chosen peer-checked:[--cut:var(--chosen)] peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
        {children}
      </span>
    </label>
  )
}

function DrawingChoice({
  name,
  checked,
  onSelect,
  drawing,
  title,
  meta,
  note,
}: {
  name: string
  checked: boolean
  onSelect: () => void
  drawing: { config: Config; highlight: Highlight }
  title: string
  meta: string
  note: string
}) {
  return (
    <Choice name={name} checked={checked} onSelect={onSelect}>
      <span className="block aspect-[5/2] w-full">
        <Thumb config={drawing.config} highlight={drawing.highlight} />
      </span>
      <Caption selected={checked} title={title} meta={meta} note={note} />
    </Choice>
  )
}

export function Swatch({
  material,
  color,
  className = '',
}: {
  material: MaterialId
  color: ColorId
  className?: string
}) {
  const [drawn, setDrawn] = useState(false)
  const hex = byId(COLORS, color).hex
  const texture = byId(MATERIALS, material).texture
  return (
    <span className={`arch block overflow-hidden ${className}`} style={{ background: hex }}>
      {drawn ? (
        <svg
          viewBox="0 0 30 40"
          preserveAspectRatio="xMidYMid slice"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <rect width="30" height="40" fill={hex} className="fabric-fill" />
          <rect width="30" height="40" fill={`url(#tex-${texture})`} />
          {texture === 'velvet' && <rect width="30" height="40" fill="url(#sheen)" />}
          <rect width="30" height="40" fill="url(#swatch-light)" />
        </svg>
      ) : (
        <img
          src={`./renders/swatches/${material}/${color}.webp`}
          alt=""
          draggable={false}
          onError={() => setDrawn(true)}
          className="block h-full w-full object-cover"
        />
      )}
    </span>
  )
}

export function Steps({ config, update }: { config: Config; update: (patch: Partial<Config>) => void }) {
  const { t, pick, signed } = useI18n()
  const total = totalPrice(config)
  const material = byId(MATERIALS, config.material)
  const color = byId(COLORS, config.color)

  const note = (checked: boolean, patch: Partial<Config>) => {
    if (checked) return t('option.chosen')
    const diff = totalPrice({ ...config, ...patch }) - total
    return diff === 0 ? t('option.noSurcharge') : signed(diff)
  }

  const endMeta = (id: EndId) => {
    if (id === 'open') return t('option.open')
    if (id === 'arm') return t('option.wide', { cm: getEndWidth(id) })
    return t('option.high', { cm: getEndWidth(id) })
  }

  const endStep = (side: 'left' | 'right') => {
    const patch = (id: EndId): Partial<Config> => (side === 'left' ? { left: id } : { right: id })
    return (
      <Step
        name={side}
        title={t(side === 'left' ? 'step.left' : 'step.right')}
        question={t(side === 'left' ? 'step.left.question' : 'step.right.question')}
        value={pick(byId(ENDS, config[side]).label)}
      >
        <div className="grid grid-cols-3 gap-4 lg:gap-6">
          {ENDS.map((end) => (
            <DrawingChoice
              key={end.id}
              name={side}
              checked={config[side] === end.id}
              onSelect={() => update(patch(end.id))}
              drawing={{ config: { ...config, ...patch(end.id) }, highlight: side }}
              title={pick(end.label)}
              meta={endMeta(end.id)}
              note={note(config[side] === end.id, patch(end.id))}
            />
          ))}
        </div>
      </Step>
    )
  }

  return (
    <>
      <Step
        name="seats"
        title={t('step.seats')}
        question={t('step.seats.question')}
        value={pick(byId(SEATS, config.seats).label)}
      >
        <div className="grid grid-cols-2 gap-4 lg:gap-6">
          {SEATS.map((seat) => (
            <DrawingChoice
              key={seat.id}
              name="seats"
              checked={config.seats === seat.id}
              onSelect={() => update({ seats: seat.id })}
              drawing={{ config: { ...config, seats: seat.id }, highlight: 'seats' }}
              title={pick(seat.label)}
              meta={t('option.wide', { cm: seat.id * SIZES.seatWidth })}
              note={note(config.seats === seat.id, { seats: seat.id })}
            />
          ))}
        </div>
      </Step>

      {endStep('left')}
      {endStep('right')}

      <Step
        name="stool"
        title={t('step.stool')}
        question={t('step.stool.question')}
        value={config.stool ? t('option.withStool') : t('option.without')}
      >
        <div className="grid grid-cols-2 gap-4 lg:gap-6">
          {[false, true].map((on) => (
            <DrawingChoice
              key={String(on)}
              name="stool"
              checked={config.stool === on}
              onSelect={() => update({ stool: on })}
              drawing={{ config: { ...config, stool: on }, highlight: 'stool' }}
              title={on ? t('option.withStool') : t('option.without')}
              meta={
                on ? t('option.stoolSize', { width: SIZES.stool.width, depth: SIZES.stool.depth }) : t('option.nothing')
              }
              note={note(config.stool === on, { stool: on })}
            />
          ))}
        </div>
      </Step>

      <Step name="fabric" title={t('step.fabric')} question={t('step.fabric.question')} value={pick(material.label)}>
        <div className="grid grid-cols-4 gap-3 lg:gap-5">
          {MATERIALS.map((materialOption) => (
            <Choice
              key={materialOption.id}
              name="fabric"
              checked={config.material === materialOption.id}
              onSelect={() => update({ material: materialOption.id })}
            >
              <Swatch material={materialOption.id} color={color.id} className="aspect-[3/4] w-full" />
              <Caption
                selected={config.material === materialOption.id}
                title={pick(materialOption.label)}
                meta={pick(materialOption.fabric)}
                note={note(config.material === materialOption.id, { material: materialOption.id })}
              />
            </Choice>
          ))}
        </div>
      </Step>

      <Step name="color" title={t('step.color')} question={t('step.color.question')} value={pick(color.label)}>
        <div className="grid grid-cols-3 gap-x-2.5 gap-y-6 sm:grid-cols-6 lg:gap-x-4">
          {COLORS.map((colorOption) => (
            <Choice
              key={colorOption.id}
              name="color"
              checked={config.color === colorOption.id}
              onSelect={() => update({ color: colorOption.id })}
            >
              <Swatch material={material.id} color={colorOption.id} className="aspect-[3/4] w-full" />
              <span
                className={`mt-2.5 block text-[13px] leading-tight ${config.color === colorOption.id ? 'font-bold text-ink' : 'text-ink-soft'}`}
              >
                {pick(colorOption.label)}
              </span>
            </Choice>
          ))}
        </div>
      </Step>
    </>
  )
}

export function Breakdown({ config }: { config: Config }) {
  const { t, pick, money } = useI18n()
  const material = byId(MATERIALS, config.material)
  const labels = {
    base: t('priceLine.base'),
    seats: t('priceLine.seats', { seats: pick(byId(SEATS, config.seats).label) }),
    left: t('priceLine.left', { part: pick(byId(ENDS, config.left).label) }),
    right: t('priceLine.right', { part: pick(byId(ENDS, config.right).label) }),
    stool: t('priceLine.stool'),
    fabric: t('priceLine.fabric', {
      fabric: pick(material.label).toLowerCase(),
      pct: Math.round((material.factor - 1) * 100),
    }),
  }
  const trust: [string, string][] = [
    [t('footer.delivery'), 'delivery'],
    [t('trust.warranty'), 'warranty'],
    [t('trust.faq'), 'questions'],
  ]

  return (
    <section className="px-6 py-9 lg:px-10">
      <details className="group" open>
        <summary className="flex min-h-10 list-none items-center justify-between gap-4">
          <span className="heading text-[2rem]">{t('price.breakdown')}</span>
          <PlusIcon className="text-ink-soft" />
        </summary>
        <dl className="mt-4 bg-surface px-4 py-2 text-[15px] tabular-nums">
          {priceLines(config).map((line) => (
            <div key={line.key} className="flex justify-between gap-4 py-1.5">
              <dt className="text-ink-soft">{labels[line.key]}</dt>
              <dd>{money(line.amount)}</dd>
            </div>
          ))}
          <div className="mt-1 flex justify-between gap-4 py-2 font-bold">
            <dt>{t('price.total')}</dt>
            <dd>{money(totalPrice(config))}</dd>
          </div>
        </dl>
      </details>
      <Specs config={config} />
      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
        {trust.map(([item, anchor]) => (
          <li key={item}>
            <Link to="support" anchor={anchor} className="link">
              {item}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[15px]">
        <Link to="business" className="link">
          {t('business.cta')}
        </Link>
      </p>
    </section>
  )
}

// as a list too, the drawings title block with these is hidden on phones
function Specs({ config }: { config: Config }) {
  const { t, pick } = useI18n()
  const size = measureSofa(config)
  const material = byId(MATERIALS, config.material)
  const stoolSize = formatSize([SIZES.stool.width, SIZES.stool.depth, SIZES.stool.height])
  const rows: [string, string][] = [
    [t('step.seats'), pick(byId(SEATS, config.seats).label)],
    [t('step.left'), pick(byId(ENDS, config.left).label)],
    [t('step.right'), pick(byId(ENDS, config.right).label)],
    [t('step.stool'), config.stool ? `${t('shop.with')}, ${stoolSize}` : t('option.without')],
    [t('sizes.width'), `${size.width} cm`],
    [t('sizes.depth'), `${size.depth} cm`],
    [t('sizes.height'), `${size.height} cm`],
    [t('sizes.seatHeight'), `${size.seatHeight} cm`],
    [t('step.fabric'), `${pick(material.label)}, ${pick(material.fabric).toLowerCase()}`],
    [t('step.color'), pick(byId(COLORS, config.color).label)],
    [t('fact.base'), t('fact.base.text')],
    [t('parts.care'), pick(material.care)],
  ]

  return (
    <details className="group mt-6">
      <summary className="flex min-h-10 list-none items-center justify-between gap-4">
        <span className="heading text-[2rem]">{t('sizes.title')}</span>
        <PlusIcon className="text-ink-soft" />
      </summary>
      <dl className="mt-4 bg-surface px-4 py-2 text-[15px]">
        {rows.map(([term, text]) => (
          <div key={term} className="grid grid-cols-[7rem_1fr] gap-4 py-1.5">
            <dt className="text-ink-soft">{term}</dt>
            <dd className="tabular-nums">{text}</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
