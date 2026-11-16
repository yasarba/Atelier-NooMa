import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { useI18n, type Key } from '../lib/i18n'
import { isGift, linePrice } from '../lib/pricing'
import {
  COUNTRIES, POSTCODES, basketLines, deliveryDays, fromIso, isoDay,
  type BasketItem, type Country, type Customer, type DayPart, type PayMethod,
} from '../lib/shop'
import { EmptyBasket, LinePic, StepBar, useLineDescription } from './Basket'
import { Field, Option, Select } from './Fields'
import { Link } from './Link'

export interface CheckoutDetails {
  customer: Customer
  day: string
  part: DayPart
  method: PayMethod
}

export const LANDS: Record<Country, Key> = { NL: 'land.nl', BE: 'land.be', LU: 'land.lu' }

const EMPTY: Customer = { name: '', email: '', phone: '', street: '', postcode: '', city: '', country: 'NL' }
// in App so the form survives going back to the mand
export const noDetails = (): CheckoutDetails => ({ customer: EMPTY, day: '', part: 'ochtend', method: 'ideal' })
type Outcome = 'geannuleerd' | 'mislukt' | 'verlopen'
type FieldName = 'name' | 'email' | 'phone' | 'street' | 'postcode' | 'city'
type Errors = Partial<Record<FieldName, string>>
const BACK: Record<Outcome, Key> = {
  geannuleerd: 'test.terug.geannuleerd',
  mislukt: 'test.terug.mislukt',
  verlopen: 'test.terug.verlopen',
}

export function Checkout({ items, expired, details, onDetails, onPaid, onBasket }: {
  items: BasketItem[]
  expired: boolean
  details: CheckoutDetails
  onDetails: Dispatch<SetStateAction<CheckoutDetails>>
  onPaid: (details: CheckoutDetails) => void
  onBasket: () => void
}) {
  const { t, money, day: dayName } = useI18n()
  const [step, setStep] = useState<1 | 2>(1)
  const days = deliveryDays()
  const { customer, part, method } = details
  // a day picked earlier can be in the past by now
  const day = days.some((date) => isoDay(date) === details.day) ? details.day : isoDay(days[0])
  const [testing, setTesting] = useState(false)
  const [notice, setNotice] = useState<Outcome | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const total = items.reduce((sum, item) => sum + linePrice(item.line), 0)
  // gift cards only: nothing to deliver, so no day
  const gifts = items.every((item) => isGift(item.line))
  const country = customer.country ?? 'NL'
  const pick = (patch: Partial<CheckoutDetails>) => onDetails((current) => ({ ...current, ...patch }))
  const clearError = (name: keyof Customer) => {
    if (name === 'country') setErrors((prev) => ({ ...prev, postcode: undefined }))
    else setErrors((prev) => ({ ...prev, [name]: undefined }))
  }
  const field = (name: keyof Customer) => ({
    name,
    value: customer[name],
    onChange: (e: { target: { value: string } }) => {
      onDetails((d) => ({ ...d, customer: { ...d.customer, [name]: e.target.value } }))
      clearError(name)
    },
  })
  const validate = () => {
    const next: Errors = {}
    if (!customer.name.trim()) next.name = t('kassa.fout.verplicht')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) next.email = t('kassa.fout.email')
    if (!customer.phone.trim()) next.phone = t('kassa.fout.verplicht')
    if (!customer.street.trim()) next.street = t('kassa.fout.verplicht')
    if (!customer.postcode.trim()) next.postcode = t('kassa.fout.verplicht')
    else if (!new RegExp(`^(?:${POSTCODES[country].pattern})$`, 'i').test(customer.postcode.trim())) next.postcode = t('kassa.fout.postcode')
    if (!customer.city.trim()) next.city = t('kassa.fout.verplicht')
    setErrors(next)
    return Object.keys(next).length === 0
  }
  const toStep = (target: 1 | 2) => {
    setStep(target)
    window.scrollTo({ top: 0 })
  }

  if (!items.length) return <EmptyBasket expired={expired} />

  return (
    <main className="lg:grid lg:min-h-[calc(100dvh-var(--kop))] lg:grid-cols-[minmax(0,1fr)_30rem] xl:grid-cols-2">
      <div className="px-6 pb-16 pt-8 lg:px-10 lg:pt-12">
        <div className="max-w-[40rem] lg:ml-auto">
          <StepBar at={step} onBack={(target) => (target === 0 ? onBasket() : toStep(1))} />

          {step === 1 ? (
            <form noValidate className="mt-10" onSubmit={(e) => {
              e.preventDefault()
              if (validate()) toStep(2)
            }}>
              <h1 className="heading text-[2.8rem] lg:text-[3.4rem]">{t('kassa.gegevens')}</h1>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field label={t('kassa.naam')} autoComplete="name" required className="sm:col-span-2" error={errors.name} {...field('name')} />
                <Field label={t('kassa.email')} type="email" autoComplete="email" required error={errors.email} {...field('email')} />
                <Field label={t('kassa.telefoon')} hint={t('kassa.telefoon.uitleg')} type="tel" autoComplete="tel" required error={errors.phone} {...field('phone')} />
              </div>

              <h2 className="heading mt-12 text-[2rem]">{t('kassa.adres')}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-[10rem_1fr]">
                {/* country first, the postcode check depends on it */}
                <Select label={t('kassa.land')} autoComplete="country" className="sm:col-span-2" {...field('country')}>
                  {COUNTRIES.map((country) => <option key={country} value={country}>{t(LANDS[country])}</option>)}
                </Select>
                <Field label={t('kassa.straat')} autoComplete="street-address" required className="sm:col-span-2" error={errors.street} {...field('street')} />
                <Field label={t('kassa.postcode')} autoComplete="postal-code" required pattern={POSTCODES[country].pattern}
                  placeholder={POSTCODES[country].example} error={errors.postcode} {...field('postcode')} />
                <Field label={t('kassa.plaats')} autoComplete="address-level2" required error={errors.city} {...field('city')} />
              </div>

              {!gifts && (
                <>
                  <h2 className="heading mt-12 text-[2rem]">{t('kassa.dag')}</h2>
                  <div role="radiogroup" aria-label={t('kassa.dag')} className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {days.map((date) => (
                      <Option key={isoDay(date)} name="dag" checked={day === isoDay(date)} onSelect={() => pick({ day: isoDay(date) })}>
                        <span className="block first-letter:uppercase">{dayName(date)}</span>
                      </Option>
                    ))}
                  </div>
                  <div role="radiogroup" aria-label={t('kassa.dagdeel')} className="mt-2 grid gap-2 sm:grid-cols-2">
                    {(['ochtend', 'middag'] as const).map((option) => (
                      <Option key={option} name="dagdeel" checked={part === option} onSelect={() => pick({ part: option })}>
                        {t(option === 'ochtend' ? 'kassa.ochtend' : 'kassa.middag')}
                      </Option>
                    ))}
                  </div>
                  <div className="mt-6 bg-surface p-5">
                    <p className="font-bold">{t('kassa.persoonlijk')}</p>
                    <p className="mt-1 text-ink-soft">{t('kassa.persoonlijk.tekst')}</p>
                  </div>
                </>
              )}

              <button type="submit" className="order mt-10">
                <span>{t('kassa.verder')}</span>
                <span className="arrow" aria-hidden="true">→</span>
              </button>
            </form>
          ) : (
            <div className="mt-10">
              <h1 className="heading text-[2.8rem] lg:text-[3.4rem]">{t('mand.stap.betalen')}</h1>
              {notice && <p role="alert" className="mt-6 bg-chosen px-4 py-3">{t(BACK[notice])}</p>}
              <div className="mt-6 bg-surface p-5 text-[15px]">
                <p className="font-bold">{customer.name}</p>
                <p className="text-ink-soft">
                  {customer.street}, {customer.postcode.toUpperCase()} {customer.city}{country !== 'NL' && `, ${t(LANDS[country])}`}
                </p>
                <p className="text-ink-soft">{customer.email}</p>
                <p className="mt-3">
                  {gifts
                    ? t('bon.mail')
                    : t('kassa.bezorgen', { dag: dayName(fromIso(day)), dagdeel: t(part === 'ochtend' ? 'kassa.ochtend.kort' : 'kassa.middag.kort') })}
                </p>
                <button type="button" onClick={() => toStep(1)} className="link mt-3 text-[15px]">{t('kassa.wijzig')}</button>
              </div>

              <h2 className="heading mt-12 text-[2rem]">{t('kassa.methode')}</h2>
              <div role="radiogroup" aria-label={t('kassa.methode')} className="mt-5 grid gap-2 sm:grid-cols-2">
                {(['ideal', 'creditcard'] as const).map((option) => (
                  <Option key={option} name="methode" checked={method === option} onSelect={() => pick({ method: option })}>
                    <span className="block">{t(option === 'ideal' ? 'kassa.ideal' : 'kassa.creditcard')}</span>
                    <span className="block text-[14px] font-normal text-ink-soft">{t(option === 'ideal' ? 'kassa.ideal.tekst' : 'kassa.creditcard.tekst')}</span>
                  </Option>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] font-bold">
                <span className="border border-line bg-surface px-3 py-1.5">{t('kassa.ideal')}</span>
                <span className="border border-line bg-surface px-3 py-1.5">{t('kassa.trust.veilig')}</span>
                <span className="bg-chosen px-3 py-1.5 text-accent">{t('kassa.test.titel')}</span>
              </div>

              <button type="button" onClick={() => {
                setNotice(null)
                setTesting(true)
              }} disabled={testing} aria-busy={testing} className="order mt-10">
                <span className="flex items-center gap-3">
                  {t('kassa.betaal')}
                  <span className="arrow" aria-hidden="true">→</span>
                </span>
                <span className="order-price">{money(total)}</span>
              </button>

              <div role="status" className="mt-4 bg-chosen px-4 py-3 text-[13px] leading-snug">
                <span className="font-bold">{t('kassa.test.titel')}</span> {t('kassa.test')}
              </div>

              <p className="mt-3 text-[13px] text-ink-soft">
                <Link to="service" anchor="privacy" className="link">{t('voet.privacy')}</Link>
                <span aria-hidden="true"> · </span>
                <Link to="service" anchor="voorwaarden" className="link">{t('voet.voorwaarden')}</Link>
              </p>
            </div>
          )}
        </div>
      </div>

      <OrderAside items={items} total={total} />

      <TestPayment open={testing} total={total} method={method}
        onPaid={() => onPaid({ customer, day, part, method })}
        onStop={(outcome) => {
          setTesting(false)
          setNotice(outcome)
        }} />
    </main>
  )
}

function OrderAside({ items, total }: { items: BasketItem[]; total: number }) {
  const { t, money, time } = useI18n()
  const describe = useLineDescription()
  const held = Math.min(...items.map((item) => item.heldUntil))
  return (
    <aside aria-labelledby="overzicht-titel" className="bg-surface px-6 py-10 lg:px-10 lg:py-12">
      <div className="lg:sticky lg:top-28 lg:max-w-[28rem]">
        <h2 id="overzicht-titel" className="heading text-[2rem]">{t('kassa.overzicht')}</h2>
        <ul className="mt-5 grid gap-2">
          {basketLines(items).map(({ line, ids }) => {
            const description = describe(line)
            return (
              <li key={ids[0]} className="flex items-center gap-4 bg-paper p-4 text-[14px] tabular-nums">
                <span className="block aspect-[5/2] w-24 shrink-0">
                  <LinePic line={line} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{ids.length > 1 && `${ids.length} × `}{description.line}</span>
                  <span className="block text-ink-soft">{description.size}</span>
                </span>
                <span className="font-bold">{money(linePrice(line) * ids.length)}</span>
              </li>
            )
          })}
        </ul>
        <p className="mt-2 bg-paper px-4 py-3 text-[14px]">
          {t(items.length > 1 ? 'mand.vast.meer' : 'mand.vast', { tijd: time(held) })}
        </p>
        <p className="mt-5 flex items-baseline justify-between">
          <span className="text-ink-soft">
            {t('prijs.totaal')} <span className="text-[13px]">{t('prijs.btw')}</span>
          </span>
          <span className="text-[1.6rem] font-extrabold tabular-nums">{money(total)}</span>
        </p>
      </div>
    </aside>
  )
}

// the same four outcomes as mollies test mode
function TestPayment({ open, total, method, onPaid, onStop }: {
  open: boolean
  total: number
  method: PayMethod
  onPaid: () => void
  onStop: (outcome: Outcome) => void
}) {
  const { t, money } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const payTimer = useRef<number | undefined>(undefined)

  // leaving mid payment must not place the order
  useEffect(() => () => window.clearTimeout(payTimer.current), [])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      setBusy(false)
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  const pay = () => {
    setBusy(true)
    payTimer.current = window.setTimeout(onPaid, 1200)
  }

  return (
    <dialog ref={ref} aria-labelledby="test-titel"
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) onStop('geannuleerd')
      }}
      className="on-dark m-auto w-[min(30rem,calc(100vw-2rem))] bg-ink p-0 text-paper backdrop:bg-ink/70">
      <div className="p-6 sm:p-9">
        <p className="text-[14px] text-paper/75">{t(method === 'ideal' ? 'kassa.ideal' : 'kassa.creditcard')}</p>
        <h2 id="test-titel" className="heading mt-1 text-[2.6rem] text-paper">{t('test.titel')}</h2>
        <p className="mt-4 text-[2rem] font-extrabold tabular-nums">{money(total)}</p>
        {busy ? (
          <p role="status" aria-live="polite" className="mt-8 bg-paper/10 px-4 py-4 font-bold">{t('test.bezig')}</p>
        ) : (
          <>
            <p className="mt-8 font-bold">{t('test.vraag')}</p>
            <div className="mt-4 grid gap-2">
              <button type="button" onClick={pay} className="flex min-h-14 items-center justify-between bg-paper px-5 font-bold text-ink">
                {t('test.betaald')}
                <span aria-hidden="true">→</span>
              </button>
              <div className="grid gap-2 sm:grid-cols-3">
                {(['geannuleerd', 'mislukt', 'verlopen'] as const).map((outcome) => (
                  <button key={outcome} type="button" onClick={() => onStop(outcome)}
                    className="min-h-12 bg-paper/10 px-3 text-[15px] transition-colors hover:bg-paper/20">
                    {t(outcome === 'geannuleerd' ? 'test.geannuleerd' : outcome === 'mislukt' ? 'test.mislukt' : 'test.verlopen')}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
