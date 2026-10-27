import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { PRESETS, byId } from '../data/sofa'
import { DEFAULT_INTERIOR } from '../lib/config'
import { dimensions } from '../lib/geometry'
import { useI18n, type Key } from '../lib/i18n'
import { isoDay } from '../lib/shop'
import type { Config } from '../types'
import { PresetImage } from './Configurator'
import { Area, Field, Option } from './Fields'
import { pictured } from './home/Layouts'
import { RenderedSofa, useRender } from './Render'
import { Thumb } from './SofaFront'

type Use = 'kopen' | 'huren' | 'onbekend'

interface Request {
  company: string
  name: string
  email: string
  phone: string
  kind: string
  use: Use
  layouts: string[]
  count: string
  from: string
  until: string
  town: string
  note: string
}

const EMPTY: Request = {
  company: '', name: '', email: '', phone: '', kind: '', use: 'kopen', layouts: [], count: '', from: '', until: '', town: '', note: '',
}

const KINDS: [string, Key][] = [
  ['hotel', 'zak.hotel'],
  ['kantoor', 'zak.kantoor'],
  ['zorg', 'voet.zorg'],
  ['anders', 'zak.anders'],
]

const USES: [Use, Key][] = [
  ['kopen', 'zak.kopen'],
  ['huren', 'zak.huren'],
  ['onbekend', 'zak.weetniet'],
]

const LOUNGE: Config = { ...byId(PRESETS, 'lounge').modules, material: 'luxe', color: 'oudroze' }

export function BusinessPage() {
  const { t, pick } = useI18n()
  const [request, setRequest] = useState<Request>(EMPTY)
  const [sent, setSent] = useState(false)
  const thanks = useRef<HTMLDivElement>(null)
  const today = isoDay(new Date())
  const renting = request.use === 'huren'
  const set = (patch: Partial<Request>) => setRequest((r) => ({ ...r, ...patch }))
  const field = (name: Exclude<keyof Request, 'use' | 'layouts'>) => ({
    name,
    value: request[name],
    onChange: (e: { target: { value: string } }) => set({ [name]: e.target.value }),
  })
  const toggle = (id: string) =>
    setRequest((r) => ({ ...r, layouts: r.layouts.includes(id) ? r.layouts.filter((l) => l !== id) : [...r.layouts, id] }))
  const facts: [string, string][] = [
    [t('zak.vorm'), t('zak.huren.tekst')],
    [t('feit.onderstel'), t('zak.onderstel.tekst')],
  ]

  useEffect(() => {
    if (!sent) return
    window.scrollTo({ top: 0 })
    thanks.current?.focus({ preventScroll: true })
  }, [sent])

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // nothing goes out yet, later the backend mails it and keeps it
    setSent(true)
  }

  return (
    <main className="lg:grid lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_30rem] xl:grid-cols-2">
      <div className="px-6 pb-16 pt-10 lg:px-10 lg:pt-14">
        <div className="max-w-[40rem] lg:ml-auto">
          <p className="text-[14px] text-ink-soft">{t('balk.zakelijk')}</p>
          <h1 className="heading mt-1 text-[2.8rem] lg:text-[4rem]">{t('zakelijk.titel')}</h1>

          {sent ? (
            <div ref={thanks} tabIndex={-1} className="mt-10 bg-chosen p-6 outline-none">
              <h2 className="heading text-[2.2rem]">{t('zak.dank')}</h2>
              <p className="mt-2">{t('zak.dank.tekst', { email: request.email })}</p>
            </div>
          ) : (
            <>
              <p className="mt-5 max-w-[36ch] text-[1.2rem] leading-snug">{t('zak.lead')}</p>
              <form className="mt-10" onSubmit={send}>
                <h2 className="heading text-[2rem]">{t('kassa.gegevens')}</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <Field label={t('zak.bedrijf')} autoComplete="organization" required className="sm:col-span-2" {...field('company')} />
                  <Field label={t('kassa.naam')} autoComplete="name" required className="sm:col-span-2" {...field('name')} />
                  <Field label={t('kassa.email')} type="email" autoComplete="email" required {...field('email')} />
                  <Field label={t('kassa.telefoon')} hint={t('zak.optioneel')} type="tel" autoComplete="tel" {...field('phone')} />
                </div>
                <fieldset className="mt-6">
                  <legend className="text-[14px] font-bold">{t('zak.soort')}</legend>
                  <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {KINDS.map(([id, key]) => (
                      <Option key={id} name="soort" checked={request.kind === id} onSelect={() => set({ kind: id })}>
                        {t(key)}
                      </Option>
                    ))}
                  </div>
                </fieldset>

                <h2 className="heading mt-12 text-[2rem]">{t('zak.wat')}</h2>
                <p className="mt-2 text-[15px] text-ink-soft">{t('zak.wat.sub')}</p>
                <fieldset className="mt-5">
                  <legend className="text-[14px] font-bold">{t('zak.vorm')}</legend>
                  <div className="mt-1.5 grid gap-2 sm:grid-cols-3">
                    {USES.map(([id, key]) => (
                      <Option key={id} name="vorm" checked={request.use === id} onSelect={() => set({ use: id })}>
                        {t(key)}
                      </Option>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="mt-6">
                  <legend className="text-[14px] font-bold">{t('voet.opstellingen')}</legend>
                  <div className="mt-3 grid grid-cols-3 gap-4">
                    {PRESETS.map((preset) => {
                      const config = pictured(preset)
                      const on = request.layouts.includes(preset.id)
                      return (
                        <label key={preset.id} className="choice group block">
                          <input type="checkbox" checked={on} onChange={() => toggle(preset.id)} className="peer sr-only" />
                          <span className="-m-2 block p-2 peer-checked:bg-chosen peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                            <PresetImage id={preset.id} config={config} />
                            <span className={`mt-3 block leading-tight ${on ? 'font-bold' : ''}`}>{pick(preset.label)}</span>
                            <span className="mt-0.5 block text-[13.5px] leading-snug text-ink-soft">
                              {t('opst.breed', { cm: dimensions(config).width })}
                            </span>
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </fieldset>
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <Field label={t('zak.aantal')} type="number" min={1} inputMode="numeric" {...field('count')} />
                  <Field label={t('zak.plaats')} autoComplete="address-level2" {...field('town')} />
                  <Field label={t(renting ? 'zak.vanaf' : 'zak.datum')} type="date" min={today} {...field('from')} />
                  {renting && <Field label={t('zak.tot')} type="date" min={request.from || today} {...field('until')} />}
                </div>
                <Area label={t('zak.ruimte')} rows={4} className="mt-4" {...field('note')} />

                <button type="submit" className="order mt-10">
                  <span>{t('zak.versturen')}</span>
                  <span className="arrow" aria-hidden="true">→</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      <div className="bg-surface px-6 py-10 lg:px-10 lg:py-14">
        <div className="lg:sticky lg:top-28 lg:max-w-[28rem]">
          <div className="max-w-[24rem]">
            <RoomArch />
          </div>
          <dl className="mt-8 grid gap-2 text-[15px]">
            {facts.map(([term, text]) => (
              <div key={term} className="bg-paper p-5">
                <dt className="font-bold">{term}</dt>
                <dd className="mt-1 text-ink-soft">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </main>
  )
}

// the real room in an arch, the one-file build cant load renders so it gets the drawn sofa
function RoomArch() {
  const { t } = useI18n()
  const ref = useRef<HTMLSpanElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const m = useRender(DEFAULT_INTERIOR)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <span ref={ref} className="arch relative block aspect-square overflow-hidden bg-paper">
      {m === null ? (
        <span className="absolute inset-x-[9%] bottom-[20%] h-[30%]">
          <Thumb config={LOUNGE} />
        </span>
      ) : (
        size.w > 0 && <RenderedSofa interior={DEFAULT_INTERIOR} config={LOUNGE} frame={size} label={t('over.blad')} />
      )}
    </span>
  )
}
