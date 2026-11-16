import { useEffect, useState, type ReactNode } from 'react'
import { COLORS, ENDS, MATERIALS, PRESETS, PRODUCT_NAME, SEATS, byId } from '../data/sofa'
import { rememberDesign, isSameModules } from '../lib/config'
import { SIZES, formatSize, getEndWidth, measureSofa } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import { monthlyPrice, priceLines, rentShare, totalPrice } from '../lib/pricing'
import { rememberViewed } from '../lib/shop'
import type { Config, EndId, MaterialId, Modules } from '../types'
import { LOOK } from './home/Layouts'
import { PlusIcon } from './Icon'
import { Link } from './Link'
import { MobileBar, Summary, type Renting } from './Price'
import { Thumb, type Highlight } from './SofaFront'
import { Stage } from './Stage'

export function ConfiguratorPage({ config, room, onChange, onAdd, renting }: {
  config: Config
  room: string
  onChange: (config: Config) => void
  onAdd: (config: Config) => void
  renting?: Renting
}) {
  const { t, money } = useI18n()
  const update = (patch: Partial<Config>) => onChange({ ...config, ...patch })
  const add = () => onAdd(config)
  const price = renting
    ? `${money(monthlyPrice(config, rentShare(renting.months)))} ${t('huur.permaand')}`
    : money(totalPrice(config))

  // other pages start from this design
  useEffect(() => rememberDesign(config), [config])

  // counts as viewed after 1.5 s, not on every click
  useEffect(() => {
    const timer = window.setTimeout(() => rememberViewed(config), 1500)
    return () => window.clearTimeout(timer)
  }, [config])

  return (
    <>
      <main className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(26rem,32rem)]">
        <div className="sticky top-(--kop) z-20 h-[46svh] min-h-72 transition-[top] duration-300 motion-reduce:transition-none lg:h-[calc(100svh-var(--kop))]">
          <Stage config={config} room={room} />
        </div>
        <div>
          <Intro />
          <Presets config={config} onPick={update} />
          <Steps config={config} update={update} />
          <Breakdown config={config} />
          <Summary config={config} onAdd={add} renting={renting} />
          <MobileBar config={config} onAdd={add} renting={renting} />
        </div>
      </main>
      <p className="sr-only" aria-live="polite">{t('prijs.totaal')} {price}</p>
    </>
  )
}

export function Intro() {
  const { t, pick } = useI18n()
  const facts: [string, string][] = [
    [t('feit.onderstel'), t('feit.onderstel.tekst')],
    [t('feit.levering'), t('feit.levering.tekst')],
    [t('feit.stof'), t('feit.stof.tekst')],
  ]
  return (
    <section className="px-6 pb-10 pt-9 lg:px-10 lg:pt-12">
      <p className="text-[14px] text-ink-soft">{t('intro.soort')}</p>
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

export function Caption({ selected, title, meta, note }: { selected: boolean; title: string; meta?: string; note?: string }) {
  return (
    <span className="mt-3 block">
      <span className={`block leading-tight text-ink ${selected ? 'font-bold' : ''}`}>{title}</span>
      {meta && <span className="mt-0.5 block text-[13.5px] leading-snug text-ink-soft">{meta}</span>}
      {note && (
        <span className={`mt-0.5 block text-[13.5px] tabular-nums ${selected ? 'text-accent' : 'text-ink-soft'}`}>{note}</span>
      )}
    </span>
  )
}

export function Presets({ config, onPick }: { config: Config; onPick: (modules: Modules) => void }) {
  const { t, pick, money } = useI18n()
  return (
    <section aria-labelledby="presets-title" className="px-6 py-9 lg:px-10">
      <h2 id="presets-title" className="heading text-[2rem]">{t('presets.titel')}</h2>
      <p className="mt-2 text-[15px] text-ink-soft">{t('presets.sub')}</p>
      <div className="mt-6 grid grid-cols-3 gap-4 lg:gap-6">
        {PRESETS.map((preset) => {
          const active = isSameModules(config, preset.modules)
          const from = totalPrice({ ...config, ...preset.modules, material: 'basis' })
          return (
            <button key={preset.id} type="button" aria-pressed={active} onClick={() => onPick(preset.modules)}
              className="choice group -m-2 p-2 text-left aria-pressed:bg-chosen">
              <PresetImage id={preset.id} config={{ ...config, ...preset.modules }} />
              <Caption selected={active} title={pick(preset.label)} note={t('presets.vanaf', { prijs: money(from) })} />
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
      <img src={`./renders/opstellingen/${id}.webp`} alt="" loading="lazy" draggable={false} onError={() => setDrawn(true)}
        className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
    </span>
  )
}

export function Step({ name, title, question, value, children }: {
  name: string
  title: string
  question: string
  value: string
  children: ReactNode
}) {
  const id = `stap-${name}`
  return (
    <section className="px-6 py-9 lg:px-10">
      <div className="flex items-baseline gap-3">
        <h2 id={id} className="heading text-[2rem]">{title}</h2>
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
export function Choice({ name, checked, onSelect, children }: {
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

function DrawingChoice({ name, checked, onSelect, drawing, title, meta, note }: {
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

export function Swatch({ material, color, className = '' }: { material: MaterialId; color: string; className?: string }) {
  const [drawn, setDrawn] = useState(false)
  const hex = byId(COLORS, color).hex
  const texture = byId(MATERIALS, material).texture
  return (
    <span className={`arch block overflow-hidden ${className}`} style={{ background: hex }}>
      {drawn ? (
        <svg viewBox="0 0 30 40" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" aria-hidden="true">
          <rect width="30" height="40" fill={hex} className="fabric-fill" />
          <rect width="30" height="40" fill={`url(#tex-${texture})`} />
          {texture === 'velvet' && <rect width="30" height="40" fill="url(#sheen)" />}
          <rect width="30" height="40" fill="url(#swatch-light)" />
        </svg>
      ) : (
        <img src={`./renders/stalen/${material}/${color}.webp`} alt="" draggable={false} onError={() => setDrawn(true)}
          className="block h-full w-full object-cover" />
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
    if (checked) return t('optie.gekozen')
    const diff = totalPrice({ ...config, ...patch }) - total
    return diff === 0 ? t('optie.geenmeerprijs') : signed(diff)
  }

  const endMeta = (id: EndId) =>
    id === 'open'
      ? t('optie.open')
      : id === 'arm'
        ? t('optie.breed', { cm: getEndWidth(id) })
        : t('optie.hoog', { cm: getEndWidth(id) })

  const endStep = (side: 'left' | 'right') => {
    const patch = (id: EndId): Partial<Config> => (side === 'left' ? { left: id } : { right: id })
    return (
      <Step name={side} title={t(side === 'left' ? 'stap.links' : 'stap.rechts')}
        question={t(side === 'left' ? 'stap.links.vraag' : 'stap.rechts.vraag')} value={pick(byId(ENDS, config[side]).label)}>
        <div className="grid grid-cols-3 gap-4 lg:gap-6">
          {ENDS.map((end) => (
            <DrawingChoice key={end.id} name={side} checked={config[side] === end.id}
              onSelect={() => update(patch(end.id))}
              drawing={{ config: { ...config, ...patch(end.id) }, highlight: side }}
              title={pick(end.label)} meta={endMeta(end.id)} note={note(config[side] === end.id, patch(end.id))} />
          ))}
        </div>
      </Step>
    )
  }

  return (
    <>
      <Step name="zit" title={t('stap.zit')} question={t('stap.zit.vraag')} value={pick(byId(SEATS, config.seats).label)}>
        <div className="grid grid-cols-2 gap-4 lg:gap-6">
          {SEATS.map((seat) => (
            <DrawingChoice key={seat.id} name="zit" checked={config.seats === seat.id}
              onSelect={() => update({ seats: seat.id })}
              drawing={{ config: { ...config, seats: seat.id }, highlight: 'seats' }}
              title={pick(seat.label)} meta={t('optie.breed', { cm: seat.id * SIZES.seatWidth })}
              note={note(config.seats === seat.id, { seats: seat.id })} />
          ))}
        </div>
      </Step>

      {endStep('left')}
      {endStep('right')}

      <Step name="voetenbank" title={t('stap.voetenbank')} question={t('stap.voetenbank.vraag')}
        value={config.stool ? t('optie.met') : t('optie.zonder')}>
        <div className="grid grid-cols-2 gap-4 lg:gap-6">
          {[false, true].map((on) => (
            <DrawingChoice key={String(on)} name="voetenbank" checked={config.stool === on}
              onSelect={() => update({ stool: on })}
              drawing={{ config: { ...config, stool: on }, highlight: 'stool' }}
              title={on ? t('optie.met') : t('optie.zonder')}
              meta={on ? t('optie.voetenbank', { width: SIZES.stool.width, depth: SIZES.stool.depth }) : t('optie.geen')}
              note={note(config.stool === on, { stool: on })} />
          ))}
        </div>
      </Step>

      <Step name="stof" title={t('stap.stof')} question={t('stap.stof.vraag')} value={pick(material.label)}>
        <div className="grid grid-cols-4 gap-3 lg:gap-5">
          {MATERIALS.map((materialOption) => (
            <Choice key={materialOption.id} name="stof" checked={config.material === materialOption.id} onSelect={() => update({ material: materialOption.id })}>
              <Swatch material={materialOption.id} color={color.id} className="aspect-[3/4] w-full" />
              <Caption selected={config.material === materialOption.id} title={pick(materialOption.label)} meta={pick(materialOption.fabric)}
                note={note(config.material === materialOption.id, { material: materialOption.id })} />
            </Choice>
          ))}
        </div>
      </Step>

      <Step name="kleur" title={t('stap.kleur')} question={t('stap.kleur.vraag')} value={pick(color.label)}>
        <div className="grid grid-cols-3 gap-x-2.5 gap-y-6 sm:grid-cols-6 lg:gap-x-4">
          {COLORS.map((colorOption) => (
            <Choice key={colorOption.id} name="kleur" checked={config.color === colorOption.id} onSelect={() => update({ color: colorOption.id })}>
              <Swatch material={material.id} color={colorOption.id} className="aspect-[3/4] w-full" />
              <span className={`mt-2.5 block text-[13px] leading-tight ${config.color === colorOption.id ? 'font-bold text-ink' : 'text-ink-soft'}`}>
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
    base: t('regel.base'),
    seats: t('regel.seats', { zit: pick(byId(SEATS, config.seats).label) }),
    left: t('regel.left', { deel: pick(byId(ENDS, config.left).label) }),
    right: t('regel.right', { deel: pick(byId(ENDS, config.right).label) }),
    stool: t('regel.stool'),
    fabric: t('regel.fabric', { stof: pick(material.label).toLowerCase(), pct: Math.round((material.factor - 1) * 100) }),
  }
  const trust: [string, string][] = [
    [t('voet.levering'), 'levering'],
    [t('vertrouwen.garantie'), 'garantie'],
    [t('vertrouwen.faq'), 'vragen'],
  ]

  return (
    <section className="px-6 py-9 lg:px-10">
      <details className="group" open>
        <summary className="flex min-h-10 list-none items-center justify-between gap-4">
          <span className="heading text-[2rem]">{t('prijs.opbouw')}</span>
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
            <dt>{t('prijs.totaal')}</dt>
            <dd>{money(totalPrice(config))}</dd>
          </div>
        </dl>
      </details>
      <Specs config={config} />
      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
        {trust.map(([item, anchor]) => (
          <li key={item}>
            <Link to="service" anchor={anchor} className="link">{item}</Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[15px]">
        <Link to="zakelijk" className="link">{t('zakelijk')}</Link>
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
    [t('stap.zit'), pick(byId(SEATS, config.seats).label)],
    [t('stap.links'), pick(byId(ENDS, config.left).label)],
    [t('stap.rechts'), pick(byId(ENDS, config.right).label)],
    [t('stap.voetenbank'), config.stool ? `${t('shop.met')}, ${stoolSize}` : t('optie.zonder')],
    [t('maten.breedte'), `${size.width} cm`],
    [t('maten.diepte'), `${size.depth} cm`],
    [t('maten.hoogte'), `${size.height} cm`],
    [t('maten.zithoogte'), `${size.seatHeight} cm`],
    [t('stap.stof'), `${pick(material.label)}, ${pick(material.fabric).toLowerCase()}`],
    [t('stap.kleur'), pick(byId(COLORS, config.color).label)],
    [t('feit.onderstel'), t('feit.onderstel.tekst')],
    [t('los.onderhoud'), pick(material.care)],
  ]

  return (
    <details className="group mt-6">
      <summary className="flex min-h-10 list-none items-center justify-between gap-4">
        <span className="heading text-[2rem]">{t('maten.titel')}</span>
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
