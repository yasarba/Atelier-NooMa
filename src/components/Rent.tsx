import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PRESETS, RENT } from '../data/sofa'
import { useI18n } from '../lib/i18n'
import { monthlyPrice, rentShare } from '../lib/pricing'
import { isoDay } from '../lib/shop'
import type { Config } from '../types'
import { SofaArch, SofaPic, useDescribe } from './Basket'
import { Field, Option, Select } from './Fields'
import { pictured } from './home/Layouts'
import { Link } from './Link'

interface Request {
  company: string
  sector: string
  name: string
  email: string
  phone: string
  town: string
  from: string
}

const EMPTY: Request = { company: '', sector: '', name: '', email: '', phone: '', town: '', from: '' }

// months lives in App for the configurator
export function RentPage({ config, months, onMonths }: { config: Config; months: number; onMonths: (months: number) => void }) {
  const { t, pick, money, lang } = useI18n()
  const describe = useDescribe()
  const [choice, setChoice] = useState('eigen')
  const [request, setRequest] = useState<Request>(EMPTY)
  const [sent, setSent] = useState(false)
  const thanks = useRef<HTMLDivElement>(null)
  const today = isoDay(new Date())

  const choices = [
    { id: 'eigen', label: t('huur.eigen'), config },
    ...PRESETS.map((p) => ({ id: p.id, label: pick(p.label), config: pictured(p) })),
  ]
  const chosen = choices.find((c) => c.id === choice)?.config ?? config
  const perMonth = monthlyPrice(chosen, rentShare(months))
  const s = describe(chosen)

  const field = (name: keyof Request) => ({
    name,
    value: request[name],
    onChange: (e: { target: { value: string } }) => setRequest((r) => ({ ...r, [name]: e.target.value })),
  })

  useEffect(() => {
    if (!sent) return
    window.scrollTo({ top: 0 })
    thanks.current?.focus({ preventScroll: true })
  }, [sent])

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // nothing goes out yet
    setSent(true)
  }

  return (
    <main className="lg:grid lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_30rem] xl:grid-cols-2">
      <div className="px-6 pb-16 pt-10 lg:px-10 lg:pt-14">
        <div className="max-w-[40rem] lg:ml-auto">
          <h1 className="heading text-[2.8rem] lg:text-[4rem]">{t('huur.titel')}</h1>
          <p className="mt-4 inline-flex border border-accent/40 bg-surface px-4 py-2 text-sm font-bold text-accent">
            {lang === 'en' ? 'Business rental only · Hotels · Hospitality · Companies' : 'Alleen zakelijke verhuur · Hotels · Horeca · Bedrijven'}
          </p>

          {sent ? (
            <div ref={thanks} tabIndex={-1} className="mt-10 bg-chosen p-6 outline-none">
              <h2 className="heading text-[2.2rem]">{t('zak.dank')}</h2>
              <p className="mt-2">{t('zak.dank.tekst', { email: request.email })}</p>
            </div>
          ) : (
            <>
              <p className="mt-5 max-w-[36ch] text-[1.2rem] leading-snug">{t('zak.huren.tekst')}</p>
              <form className="mt-10" onSubmit={send}>
                <fieldset>
                  <legend className="heading text-[2rem]">{t('huur.welke')}</legend>
                  <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {choices.map((c) => (
                      <Option key={c.id} name="huur-bank" checked={choice === c.id} onSelect={() => setChoice(c.id)}>
                        <span className="block aspect-[5/2]">
                          <SofaPic config={c.config} />
                        </span>
                        <span className="mt-2 block">{c.label}</span>
                      </Option>
                    ))}
                  </div>
                  <p className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-[15px]">
                    <span className="tabular-nums text-ink-soft lg:hidden">{s.line} · {s.size}</span>
                    <Link to="kiezen" config={chosen} rent className="link font-bold">{t('huur.aanpassen')} →</Link>
                  </p>
                </fieldset>

                <fieldset className="mt-10">
                  <legend className="heading text-[2rem]">{t('huur.duur')}</legend>
                  <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {RENT.map((r) => (
                      <Option key={r.months} name="huur-duur" checked={months === r.months} onSelect={() => onMonths(r.months)}>
                        {t('huur.maanden', { n: r.months })}
                        <span className="block text-[13.5px] font-normal tabular-nums text-ink-soft">
                          {t('huur.maand', { prijs: money(monthlyPrice(chosen, r.share)) })}
                        </span>
                      </Option>
                    ))}
                  </div>
                </fieldset>

                <h2 className="heading mt-12 text-[2rem]">{t('kassa.gegevens')}</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <Field label={t('zak.bedrijf')} autoComplete="organization" required className="sm:col-span-2" {...field('company')} />
                  <Select label={t('zak.soort')} required name="sector" value={request.sector}
                    onChange={(e) => setRequest((r) => ({ ...r, sector: e.target.value }))}>
                    <option value="">{lang === 'en' ? 'Choose your organisation type' : 'Kies uw soort organisatie'}</option>
                    <option value="hotel">{lang === 'en' ? 'Hotel' : 'Hotel'}</option>
                    <option value="horeca">{lang === 'en' ? 'Hospitality (restaurant or café)' : 'Horeca (restaurant of café)'}</option>
                    <option value="bedrijf">{lang === 'en' ? 'Other business' : 'Ander bedrijf'}</option>
                  </Select>
                  <Field label={t('kassa.naam')} autoComplete="name" required className="sm:col-span-2" {...field('name')} />
                  <Field label={t('kassa.email')} type="email" autoComplete="email" required {...field('email')} />
                  <Field label={t('kassa.telefoon')} hint={t('zak.optioneel')} type="tel" autoComplete="tel" {...field('phone')} />
                  <Field label={t('zak.plaats')} autoComplete="address-level2" required {...field('town')} />
                  <Field label={t('zak.vanaf')} type="date" min={today} required {...field('from')} />
                </div>

                <button type="submit" className="order mt-10">
                  <span className="flex items-center gap-3">
                    {t('huur.versturen')}
                    <span className="arrow" aria-hidden="true">→</span>
                  </span>
                  <span>
                    <span className="order-price">{money(perMonth)}</span>
                    <span className="ml-1.5 text-[13px] font-normal">{t('huur.permaand')}</span>
                  </span>
                </button>
                <p className="mt-2.5 text-[13px] tabular-nums text-ink-soft">
                  {t('prijs.btw')} · {t('huur.totaal', { prijs: money(perMonth * months), n: months })}
                </p>
              </form>
            </>
          )}
        </div>
      </div>

      {/* the choices show the sofa on phones */}
      <div className="bg-surface px-10 py-14 max-lg:hidden">
        <div className="sticky top-28 max-w-[36rem]">
          {/* 14rem = top + 2 lines, 0.8 = 4:5 arch */}
          <div className="w-[min(100%,36rem,calc((100svh_-_14rem)*0.8))]">
            <SofaArch config={chosen} wall="var(--paper)" />
          </div>
          <p className="mt-6 font-bold tabular-nums">{s.line}</p>
          <p className="text-ink-soft tabular-nums">{s.size}</p>
        </div>
      </div>
    </main>
  )
}
