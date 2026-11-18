import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useI18n } from '../lib/i18n'
import { usePage } from '../lib/route'
import { isoDay } from '../lib/shop'
import { Field, Select } from './Fields'
import { Link } from './Link'
import { PageTitle } from './PageTitle'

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

// renting is business only, so this asks for company details and no products
export function RentPage() {
  const { t } = useI18n()
  // the business address shows this page too, with its own title
  const title = usePage() === 'business' ? t('nav.business') : t('nav.rent')
  const [request, setRequest] = useState<Request>(EMPTY)
  const [sent, setSent] = useState(false)
  const thanks = useRef<HTMLDivElement>(null)
  const [today] = useState(() => isoDay(new Date()))

  const field = (name: keyof Request) => ({
    name,
    value: request[name],
    onChange: (event: { target: { value: string } }) =>
      setRequest((current) => ({ ...current, [name]: event.target.value })),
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
      <PageTitle name={title} />
      <div className="mx-auto max-w-[46rem]">
        <h1 className="heading text-[2.8rem] lg:text-[4rem]">{t('rent.title')}</h1>
        <p className="mt-4 inline-flex border border-accent/40 bg-surface px-4 py-2 text-sm font-bold text-accent">
          {t('rent.businessOnly')}
        </p>

        {sent ? (
          <div ref={thanks} tabIndex={-1} className="mt-10 bg-chosen p-6 outline-none">
            <h2 className="heading text-[2.2rem]">{t('business.thanks')}</h2>
            <p className="mt-2">{t('business.thanks.text', { email: request.email })}</p>
          </div>
        ) : (
          <>
            <p className="mt-5 max-w-[46ch] text-[1.2rem] leading-snug">{t('business.rent.text')}</p>
            <p className="mt-3 max-w-[58ch] text-ink-soft">{t('rent.proposal')}</p>

            <form className="mt-10" onSubmit={send}>
              <h2 className="heading text-[2rem]">{t('checkout.details')}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field
                  label={t('business.company')}
                  autoComplete="organization"
                  required
                  className="sm:col-span-2"
                  {...field('company')}
                />
                <Select label={t('business.type')} required {...field('sector')}>
                  <option value="">{t('rent.sector.choose')}</option>
                  <option value="hotel">{t('rent.sector.hotel')}</option>
                  <option value="hospitality">{t('rent.sector.hospitality')}</option>
                  <option value="other">{t('rent.sector.other')}</option>
                </Select>
                <Field
                  label={t('checkout.name')}
                  autoComplete="name"
                  required
                  className="sm:col-span-2"
                  {...field('name')}
                />
                <Field label={t('checkout.email')} type="email" autoComplete="email" required {...field('email')} />
                <Field
                  label={t('checkout.phone')}
                  hint={t('business.optional')}
                  type="tel"
                  autoComplete="tel"
                  {...field('phone')}
                />
                <Field label={t('business.place')} autoComplete="address-level2" required {...field('town')} />
                <Field label={t('business.from')} type="date" min={today} required {...field('from')} />
              </div>

              <button type="submit" className="order mt-10">
                <span className="flex items-center gap-3">
                  {t('rent.send')}
                  <span className="arrow" aria-hidden="true">
                    →
                  </span>
                </span>
              </button>
              <p className="mt-3 text-[13px] leading-snug text-ink-soft">{t('rent.privacy')}</p>
              <p className="mt-2 text-[13px] text-ink-soft">
                <Link to="support" anchor="privacy" className="link">
                  {t('footer.privacy')}
                </Link>
                <span aria-hidden="true"> · </span>
                <Link to="support" anchor="terms" className="link">
                  {t('footer.terms')}
                </Link>
              </p>
            </form>
          </>
        )}
      </div>
    </main>
  )
}
