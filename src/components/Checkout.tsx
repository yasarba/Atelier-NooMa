import { useEffect, useMemo, useRef, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react'
import { useI18n, type Key } from '../lib/i18n'
import { isGift, linePrice } from '../lib/pricing'
import {
  COUNTRIES, POSTCODES, basketLines, deliveryDays, fromIso, isoDay,
  type BasketItem, type Country, type Customer, type DayPart, type PayMethod,
} from '../lib/shop'
import { EmptyBasket, LinePic, StepBar, useDescribe } from './Basket'
import { Field, Option, Select } from './Fields'
import { Link } from './Link'

export interface CheckoutDetails {
  customer: Customer
  day: string
  part: DayPart
  method: PayMethod
}

export const COUNTRY_LABELS: Record<Country, Key> = { NL: 'land.nl', BE: 'land.be', LU: 'land.lu' }

const EMPTY_CUSTOMER: Customer = { name: '', email: '', phone: '', street: '', postcode: '', city: '', country: 'NL' }

// Kept in App so the form survives going back to the basket.
export const emptyCheckoutDetails = (): CheckoutDetails => ({
  customer: EMPTY_CUSTOMER,
  day: '',
  part: 'ochtend',
  method: 'ideal',
})

type CheckoutStep = 1 | 2
const DETAILS_STEP: CheckoutStep = 1
const PAYMENT_STEP: CheckoutStep = 2

type PaymentOutcome = 'cancelled' | 'failed' | 'expired'
type CustomerField = 'name' | 'email' | 'phone' | 'street' | 'postcode' | 'city'
type CustomerErrors = Partial<Record<CustomerField, string>>

const OUTCOME_MESSAGES: Record<PaymentOutcome, Key> = {
  cancelled: 'test.terug.geannuleerd',
  failed: 'test.terug.mislukt',
  expired: 'test.terug.verlopen',
}

const OUTCOME_LABELS: Record<PaymentOutcome, Key> = {
  cancelled: 'test.geannuleerd',
  failed: 'test.mislukt',
  expired: 'test.verlopen',
}

const PAYMENT_OUTCOMES: PaymentOutcome[] = ['cancelled', 'failed', 'expired']
const PAYMENT_METHODS: PayMethod[] = ['ideal', 'creditcard']
const PAYMENT_METHOD_TEXT: Record<PayMethod, { label: Key; description: Key }> = {
  ideal: { label: 'kassa.ideal', description: 'kassa.ideal.tekst' },
  creditcard: { label: 'kassa.creditcard', description: 'kassa.creditcard.tekst' },
}
const DAY_PARTS: DayPart[] = ['ochtend', 'middag']

function validateCustomer(customer: Customer, country: Country, t: (key: Key) => string): CustomerErrors {
  const errors: CustomerErrors = {}
  if (!customer.name.trim()) errors.name = t('kassa.fout.verplicht')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) errors.email = t('kassa.fout.email')
  if (!customer.phone.trim()) errors.phone = t('kassa.fout.verplicht')
  if (!customer.street.trim()) errors.street = t('kassa.fout.verplicht')
  if (!customer.postcode.trim()) errors.postcode = t('kassa.fout.verplicht')
  else if (!new RegExp(`^(?:${POSTCODES[country].pattern})$`, 'i').test(customer.postcode.trim())) errors.postcode = t('kassa.fout.postcode')
  if (!customer.city.trim()) errors.city = t('kassa.fout.verplicht')
  return errors
}

export function Checkout({ items, expired, details, onDetails, onPaid, onBasket }: {
  items: BasketItem[]
  expired: boolean
  details: CheckoutDetails
  onDetails: Dispatch<SetStateAction<CheckoutDetails>>
  onPaid: (details: CheckoutDetails) => void
  onBasket: () => void
}) {
  const { t, money, day: formatDay } = useI18n()
  const [step, setStep] = useState<CheckoutStep>(DETAILS_STEP)
  const deliveryDates = useMemo(() => deliveryDays(), [])
  const { customer, part, method: paymentMethod } = details

  // An old delivery day may already have passed.
  const deliveryDay = deliveryDates.some((date) => isoDay(date) === details.day) ? details.day : isoDay(deliveryDates[0])
  const [testPaymentOpen, setTestPaymentOpen] = useState(false)
  const [paymentNotice, setPaymentNotice] = useState<PaymentOutcome | null>(null)
  const [fieldErrors, setFieldErrors] = useState<CustomerErrors>({})
  const basketTotal = items.reduce((sum, item) => sum + linePrice(item.line), 0)
  const allGiftCards = items.every((item) => isGift(item.line))
  const shippingCountry = customer.country ?? 'NL'

  const patchDetails = (patch: Partial<CheckoutDetails>) => onDetails((current) => ({ ...current, ...patch }))
  const clearFieldError = (name: keyof Customer) => {
    if (name === 'country') setFieldErrors((current) => ({ ...current, postcode: undefined }))
    else setFieldErrors((current) => ({ ...current, [name]: undefined }))
  }
  const fieldProps = (name: keyof Customer) => ({
    name,
    value: customer[name],
    onChange: (event: { target: { value: string } }) => {
      onDetails((current) => ({ ...current, customer: { ...current.customer, [name]: event.target.value } }))
      clearFieldError(name)
    },
  })
  const goToStep = (nextStep: CheckoutStep) => {
    setStep(nextStep)
    window.scrollTo({ top: 0 })
  }
  const submitDetails = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors = validateCustomer(customer, shippingCountry, t)
    setFieldErrors(errors)
    if (Object.keys(errors).length === 0) goToStep(PAYMENT_STEP)
  }

  if (!items.length) return <EmptyBasket expired={expired} />

  return (
    <main className="lg:grid lg:min-h-[calc(100dvh-var(--kop))] lg:grid-cols-[minmax(0,1fr)_30rem] xl:grid-cols-2">
      <div className="px-6 pb-16 pt-8 lg:px-10 lg:pt-12">
        <div className="max-w-[40rem] lg:ml-auto">
          <StepBar at={step} onBack={(stepIndex) => (stepIndex === 0 ? onBasket() : goToStep(DETAILS_STEP))} />

          {step === DETAILS_STEP ? (
            <form noValidate className="mt-10" onSubmit={submitDetails}>
              <h1 className="heading text-[2.8rem] lg:text-[3.4rem]">{t('kassa.gegevens')}</h1>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field label={t('kassa.naam')} autoComplete="name" required className="sm:col-span-2" error={fieldErrors.name} {...fieldProps('name')} />
                <Field label={t('kassa.email')} type="email" autoComplete="email" required error={fieldErrors.email} {...fieldProps('email')} />
                <Field label={t('kassa.telefoon')} hint={t('kassa.telefoon.uitleg')} type="tel" autoComplete="tel" required error={fieldErrors.phone} {...fieldProps('phone')} />
              </div>

              <h2 className="heading mt-12 text-[2rem]">{t('kassa.adres')}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-[10rem_1fr]">
                {/* The postcode follows it. */}
                <Select label={t('kassa.land')} autoComplete="country" className="sm:col-span-2" {...fieldProps('country')}>
                  {COUNTRIES.map((country) => <option key={country} value={country}>{t(COUNTRY_LABELS[country])}</option>)}
                </Select>
                <Field label={t('kassa.straat')} autoComplete="street-address" required className="sm:col-span-2" error={fieldErrors.street} {...fieldProps('street')} />
                <Field label={t('kassa.postcode')} autoComplete="postal-code" required pattern={POSTCODES[shippingCountry].pattern}
                  placeholder={POSTCODES[shippingCountry].example} error={fieldErrors.postcode} {...fieldProps('postcode')} />
                <Field label={t('kassa.plaats')} autoComplete="address-level2" required error={fieldErrors.city} {...fieldProps('city')} />
              </div>

              {!allGiftCards && (
                <>
                  <h2 className="heading mt-12 text-[2rem]">{t('kassa.dag')}</h2>
                  <div role="radiogroup" aria-label={t('kassa.dag')} className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {deliveryDates.map((date) => (
                      <Option key={isoDay(date)} name="delivery-day" checked={deliveryDay === isoDay(date)} onSelect={() => patchDetails({ day: isoDay(date) })}>
                        <span className="block first-letter:uppercase">{formatDay(date)}</span>
                      </Option>
                    ))}
                  </div>
                  <div role="radiogroup" aria-label={t('kassa.dagdeel')} className="mt-2 grid gap-2 sm:grid-cols-2">
                    {DAY_PARTS.map((dayPart) => (
                      <Option key={dayPart} name="delivery-part" checked={part === dayPart} onSelect={() => patchDetails({ part: dayPart })}>
                        {t(dayPart === 'ochtend' ? 'kassa.ochtend' : 'kassa.middag')}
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
              {paymentNotice && <p role="alert" className="mt-6 bg-chosen px-4 py-3">{t(OUTCOME_MESSAGES[paymentNotice])}</p>}
              <div className="mt-6 bg-surface p-5 text-[15px]">
                <p className="font-bold">{customer.name}</p>
                <p className="text-ink-soft">
                  {customer.street}, {customer.postcode.toUpperCase()} {customer.city}{shippingCountry !== 'NL' && `, ${t(COUNTRY_LABELS[shippingCountry])}`}
                </p>
                <p className="text-ink-soft">{customer.email}</p>
                <p className="mt-3">
                  {allGiftCards
                    ? t('bon.mail')
                    : t('kassa.bezorgen', { dag: formatDay(fromIso(deliveryDay)), dagdeel: t(part === 'ochtend' ? 'kassa.ochtend.kort' : 'kassa.middag.kort') })}
                </p>
                <button type="button" onClick={() => goToStep(DETAILS_STEP)} className="link mt-3 text-[15px]">{t('kassa.wijzig')}</button>
              </div>

              <h2 className="heading mt-12 text-[2rem]">{t('kassa.methode')}</h2>
              <PaymentMethodOptions method={paymentMethod} onChange={(method) => patchDetails({ method })} />

              <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] font-bold">
                <span className="border border-line bg-surface px-3 py-1.5">{t('kassa.ideal')}</span>
                <span className="border border-line bg-surface px-3 py-1.5">{t('kassa.trust.veilig')}</span>
                <span className="bg-chosen px-3 py-1.5 text-accent">{t('kassa.test.titel')}</span>
              </div>

              <button type="button" onClick={() => {
                setPaymentNotice(null)
                setTestPaymentOpen(true)
              }} disabled={testPaymentOpen} aria-busy={testPaymentOpen} className="order mt-10">
                <span className="flex items-center gap-3">
                  {t('kassa.betaal')}
                  <span className="arrow" aria-hidden="true">→</span>
                </span>
                <span className="order-price">{money(basketTotal)}</span>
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

      <CheckoutSummary items={items} total={basketTotal} />

      <TestPaymentDialog open={testPaymentOpen} total={basketTotal} method={paymentMethod}
        onPaid={() => onPaid({ customer, day: deliveryDay, part, method: paymentMethod })}
        onStop={(outcome) => {
          setTestPaymentOpen(false)
          setPaymentNotice(outcome)
        }} />
    </main>
  )
}

function PaymentMethodOptions({ method, onChange }: { method: PayMethod; onChange: (method: PayMethod) => void }) {
  const { t } = useI18n()
  return (
    <div role="radiogroup" aria-label={t('kassa.methode')} className="mt-5 grid gap-2 sm:grid-cols-2">
      {PAYMENT_METHODS.map((option) => (
        <Option key={option} name="payment-method" checked={method === option} onSelect={() => onChange(option)}>
          <span className="block">{t(PAYMENT_METHOD_TEXT[option].label)}</span>
          <span className="block text-[14px] font-normal text-ink-soft">{t(PAYMENT_METHOD_TEXT[option].description)}</span>
        </Option>
      ))}
    </div>
  )
}

function CheckoutSummary({ items, total }: { items: BasketItem[]; total: number }) {
  const { t, money, time } = useI18n()
  const describe = useDescribe()
  const holdExpiresAt = Math.min(...items.map((item) => item.heldUntil))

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
          {t(items.length > 1 ? 'mand.vast.meer' : 'mand.vast', { tijd: time(holdExpiresAt) })}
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

// Fake Mollie test-mode page.
function TestPaymentDialog({ open, total, method, onPaid, onStop }: {
  open: boolean
  total: number
  method: PayMethod
  onPaid: () => void
  onStop: (outcome: PaymentOutcome) => void
}) {
  const { t, money } = useI18n()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      setProcessing(false)
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  const completePayment = () => {
    setProcessing(true)
    window.setTimeout(onPaid, 1200)
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="test-titel"
      onCancel={(event) => {
        event.preventDefault()
        if (!processing) onStop('cancelled')
      }}
      className="on-dark m-auto w-[min(30rem,calc(100vw-2rem))] bg-ink p-0 text-paper backdrop:bg-ink/70">
      <div className="p-6 sm:p-9">
        <p className="text-[14px] text-paper/75">{t(PAYMENT_METHOD_TEXT[method].label)}</p>
        <h2 id="test-titel" className="heading mt-1 text-[2.6rem] text-paper">{t('test.titel')}</h2>
        <p className="mt-4 text-[2rem] font-extrabold tabular-nums">{money(total)}</p>
        {processing ? (
          <p role="status" aria-live="polite" className="mt-8 bg-paper/10 px-4 py-4 font-bold">{t('test.bezig')}</p>
        ) : (
          <>
            <p className="mt-8 font-bold">{t('test.vraag')}</p>
            <div className="mt-4 grid gap-2">
              <button type="button" onClick={completePayment} className="flex min-h-14 items-center justify-between bg-paper px-5 font-bold text-ink">
                {t('test.betaald')}
                <span aria-hidden="true">→</span>
              </button>
              <div className="grid gap-2 sm:grid-cols-3">
                {PAYMENT_OUTCOMES.map((outcome) => (
                  <button key={outcome} type="button" onClick={() => onStop(outcome)}
                    className="min-h-12 bg-paper/10 px-3 text-[15px] transition-colors hover:bg-paper/20">
                    {t(OUTCOME_LABELS[outcome])}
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
