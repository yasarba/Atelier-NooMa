import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useI18n } from '../lib/i18n'
import { isoDay } from '../lib/shop'
import { Field, Select } from './Fields'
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

// Huren is zakelijk: geen producten, alleen bedrijfsgegevens.
export function RentPage() {
  const { t, lang } = useI18n()
  const [request, setRequest] = useState<Request>(EMPTY)
  const [sent, setSent] = useState(false)
  const thanks = useRef<HTMLDivElement>(null)
  const today = isoDay(new Date())

  const field = (name: keyof Request) => ({
    name,
    value: request[name],
    onChange: (event: { target: { value: string } }) => setRequest((current) => ({ ...current, [name]: event.target.value })),
  })

  useEffect(() => {
    if (!sent) return
    window.scrollTo({ top: 0 })
    thanks.current?.focus({ preventScroll: true })
  }, [sent])

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // nothing goes out yet
    setSent(true)
  }

  return (
    <main className="px-6 pb-20 pt-10 lg:px-10 lg:pt-14">
      <div className="mx-auto max-w-[46rem]">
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
            <p className="mt-5 max-w-[46ch] text-[1.2rem] leading-snug">{t('zak.huren.tekst')}</p>
            <p className="mt-3 max-w-[58ch] text-ink-soft">
              {lang === 'en'
                ? 'Tell us about your space, quantity and timing; we will put together a personal proposal and get in touch.'
                : 'Vertel ons over uw ruimte, het aantal banken en uw planning; dan maken we een persoonlijk voorstel en nemen we contact met u op.'}
            </p>

            <form className="mt-10" onSubmit={send}>
              <h2 className="heading text-[2rem]">{t('kassa.gegevens')}</h2>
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
              </button>
              <p className="mt-3 text-[13px] leading-snug text-ink-soft">{t('huur.privacy')}</p>
              <p className="mt-2 text-[13px] text-ink-soft">
                <Link to="service" anchor="privacy" className="link">{t('voet.privacy')}</Link>
                <span aria-hidden="true"> · </span>
                <Link to="service" anchor="voorwaarden" className="link">{t('voet.voorwaarden')}</Link>
              </p>
            </form>
          </>
        )}
      </div>
    </main>
  )
}
