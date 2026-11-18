import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { useBasket } from '../hooks/useBasket'
import { useI18n, type Key } from '../lib/i18n'
import { isGift, linePrice } from '../lib/pricing'
import { useNav } from '../lib/route'
import {
  COUNTRIES,
  POSTCODES,
  basketLines,
  deliveryDays,
  fromIso,
  isoDay,
  nextOrderId,
  saveOrder,
  type BasketItem,
  type Country,
  type Customer,
  type DayPart,
  type PayMethod,
} from '../lib/shop'
import { EmptyBasket, LinePic, StepBar, useLineDescription } from './Basket'
import { Field, Option, Select } from './Fields'
import { Link } from './Link'
import { PageTitle } from './PageTitle'

export interface CheckoutDetails {
  customer: Customer
  day: string
  part: DayPart
  method: PayMethod
}

export const LANDS: Record<Country, Key> = { NL: 'country.nl', BE: 'country.be', LU: 'country.lu' }

const EMPTY: Customer = { name: '', email: '', phone: '', street: '', postcode: '', city: '', country: 'NL' }
// kept in App so the form survives going back to the cart
export const noDetails = (): CheckoutDetails => ({ customer: EMPTY, day: '', part: 'morning', method: 'ideal' })
type Outcome = 'canceled' | 'failed' | 'expired'
// how long the test payment pretends to talk to the bank
const TEST_PAYMENT_MS = 1200
type FieldName = 'name' | 'email' | 'phone' | 'street' | 'postcode' | 'city'
type Errors = Partial<Record<FieldName, string>>
const OUTCOME_LABEL: Record<Outcome, Key> = {
  canceled: 'testPayment.canceled',
  failed: 'testPayment.failed',
  expired: 'testPayment.expired',
}
const BACK: Record<Outcome, Key> = {
  canceled: 'testPayment.back.canceled',
  failed: 'testPayment.back.failed',
  expired: 'testPayment.back.expired',
}

export function CheckoutPage({
  details,
  onDetails,
}: {
  details: CheckoutDetails
  onDetails: Dispatch<SetStateAction<CheckoutDetails>>
}) {
  const { t, money, day: dayName } = useI18n()
  const basket = useBasket()
  const { items, expired } = basket
  const { go } = useNav()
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
    onChange: (event: { target: { value: string } }) => {
      onDetails((current) => ({ ...current, customer: { ...current.customer, [name]: event.target.value } }))
      clearError(name)
    },
  })
  const validate = () => {
    const next: Errors = {}
    if (!customer.name.trim()) next.name = t('checkout.error.required')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) next.email = t('checkout.error.email')
    if (!customer.phone.trim()) next.phone = t('checkout.error.required')
    if (!customer.street.trim()) next.street = t('checkout.error.required')
    if (!customer.postcode.trim()) next.postcode = t('checkout.error.required')
    else if (!new RegExp(`^(?:${POSTCODES[country].pattern})$`, 'i').test(customer.postcode.trim()))
      next.postcode = t('checkout.error.postcode')
    if (!customer.city.trim()) next.city = t('checkout.error.required')
    setErrors(next)
    return Object.keys(next).length === 0
  }
  const toStep = (target: 1 | 2) => {
    setStep(target)
    window.scrollTo({ top: 0 })
  }

  // test payment only, mollie comes with laravel
  const placeOrder = () => {
    const id = nextOrderId()
    saveOrder({ id, paidAt: Date.now(), items: items.map((item) => item.line), customer, day, part, method })
    basket.empty()
    onDetails(noDetails())
    go('order', { orderId: id })
  }

  if (!items.length) {
    return (
      <>
        <PageTitle name={t('cart.checkout')} />
        <EmptyBasket expired={expired} />
      </>
    )
  }

  return (
    <main className="lg:grid lg:min-h-[calc(100dvh-var(--header-height))] lg:grid-cols-[minmax(0,1fr)_30rem] xl:grid-cols-2">
      <PageTitle name={t('cart.checkout')} />
      <div className="px-6 pb-16 pt-8 lg:px-10 lg:pt-12">
        <div className="max-w-[40rem] lg:ml-auto">
          <StepBar at={step} onBack={(target) => (target === 0 ? go('cart') : toStep(1))} />

          {step === 1 ? (
            <form
              noValidate
              className="mt-10"
              onSubmit={(event) => {
                event.preventDefault()
                if (validate()) toStep(2)
              }}
            >
              <h1 className="heading text-[2.8rem] lg:text-[3.4rem]">{t('checkout.details')}</h1>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field
                  label={t('checkout.name')}
                  autoComplete="name"
                  required
                  className="sm:col-span-2"
                  error={errors.name}
                  {...field('name')}
                />
                <Field
                  label={t('checkout.email')}
                  type="email"
                  autoComplete="email"
                  required
                  error={errors.email}
                  {...field('email')}
                />
                <Field
                  label={t('checkout.phone')}
                  hint={t('checkout.phone.help')}
                  type="tel"
                  autoComplete="tel"
                  required
                  error={errors.phone}
                  {...field('phone')}
                />
              </div>

              <h2 className="heading mt-12 text-[2rem]">{t('checkout.address')}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-[10rem_1fr]">
                {/* country first, the postcode check depends on it */}
                <Select
                  label={t('checkout.country')}
                  autoComplete="country"
                  className="sm:col-span-2"
                  {...field('country')}
                >
                  {COUNTRIES.map((country) => (
                    <option key={country} value={country}>
                      {t(LANDS[country])}
                    </option>
                  ))}
                </Select>
                <Field
                  label={t('checkout.street')}
                  autoComplete="street-address"
                  required
                  className="sm:col-span-2"
                  error={errors.street}
                  {...field('street')}
                />
                <Field
                  label={t('checkout.postcode')}
                  autoComplete="postal-code"
                  required
                  pattern={POSTCODES[country].pattern}
                  placeholder={POSTCODES[country].example}
                  error={errors.postcode}
                  {...field('postcode')}
                />
                <Field
                  label={t('checkout.city')}
                  autoComplete="address-level2"
                  required
                  error={errors.city}
                  {...field('city')}
                />
              </div>

              {!gifts && (
                <>
                  <h2 className="heading mt-12 text-[2rem]">{t('checkout.day')}</h2>
                  <div
                    role="radiogroup"
                    aria-label={t('checkout.day')}
                    className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5"
                  >
                    {days.map((date) => (
                      <Option
                        key={isoDay(date)}
                        name="day"
                        checked={day === isoDay(date)}
                        onSelect={() => pick({ day: isoDay(date) })}
                      >
                        <span className="block first-letter:uppercase">{dayName(date)}</span>
                      </Option>
                    ))}
                  </div>
                  <div role="radiogroup" aria-label={t('checkout.dayPart')} className="mt-2 grid gap-2 sm:grid-cols-2">
                    {(['morning', 'afternoon'] as const).map((option) => (
                      <Option
                        key={option}
                        name="dayPart"
                        checked={part === option}
                        onSelect={() => pick({ part: option })}
                      >
                        {t(option === 'morning' ? 'checkout.morning' : 'checkout.afternoon')}
                      </Option>
                    ))}
                  </div>
                  <div className="mt-6 bg-surface p-5">
                    <p className="font-bold">{t('checkout.inPerson')}</p>
                    <p className="mt-1 text-ink-soft">{t('checkout.inPerson.text')}</p>
                  </div>
                </>
              )}

              <button type="submit" className="order mt-10">
                <span>{t('checkout.continue')}</span>
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </form>
          ) : (
            <div className="mt-10">
              <h1 className="heading text-[2.8rem] lg:text-[3.4rem]">{t('cart.step.payment')}</h1>
              {notice && (
                <p role="alert" className="mt-6 bg-chosen px-4 py-3">
                  {t(BACK[notice])}
                </p>
              )}
              <div className="mt-6 bg-surface p-5 text-[15px]">
                <p className="font-bold">{customer.name}</p>
                <p className="text-ink-soft">
                  {customer.street}, {customer.postcode.toUpperCase()} {customer.city}
                  {country !== 'NL' && `, ${t(LANDS[country])}`}
                </p>
                <p className="text-ink-soft">{customer.email}</p>
                <p className="mt-3">
                  {gifts
                    ? t('giftCard.mail')
                    : t('checkout.deliverOn', {
                        day: dayName(fromIso(day)),
                        dayPart: t(part === 'morning' ? 'checkout.morning.short' : 'checkout.afternoon.short'),
                      })}
                </p>
                <button type="button" onClick={() => toStep(1)} className="link mt-3 text-[15px]">
                  {t('checkout.change')}
                </button>
              </div>

              <h2 className="heading mt-12 text-[2rem]">{t('checkout.method')}</h2>
              <div role="radiogroup" aria-label={t('checkout.method')} className="mt-5 grid gap-2 sm:grid-cols-2">
                {(['ideal', 'creditcard'] as const).map((option) => (
                  <Option
                    key={option}
                    name="method"
                    checked={method === option}
                    onSelect={() => pick({ method: option })}
                  >
                    <span className="block">{t(option === 'ideal' ? 'checkout.ideal' : 'checkout.creditCard')}</span>
                    <span className="block text-[14px] font-normal text-ink-soft">
                      {t(option === 'ideal' ? 'checkout.ideal.text' : 'checkout.creditCard.text')}
                    </span>
                  </Option>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] font-bold">
                <span className="border border-line bg-surface px-3 py-1.5">{t('checkout.ideal')}</span>
                <span className="border border-line bg-surface px-3 py-1.5">{t('checkout.trust.secure')}</span>
                <span className="bg-chosen px-3 py-1.5 text-accent">{t('checkout.test.title')}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setNotice(null)
                  setTesting(true)
                }}
                disabled={testing}
                aria-busy={testing}
                className="order mt-10"
              >
                <span className="flex items-center gap-3">
                  {t('checkout.pay')}
                  <span className="arrow" aria-hidden="true">
                    →
                  </span>
                </span>
                <span className="order-price">{money(total)}</span>
              </button>

              <div role="status" className="mt-4 bg-chosen px-4 py-3 text-[13px] leading-snug">
                <span className="font-bold">{t('checkout.test.title')}</span> {t('checkout.test')}
              </div>

              <p className="mt-3 text-[13px] text-ink-soft">
                <Link to="support" anchor="privacy" className="link">
                  {t('footer.privacy')}
                </Link>
                <span aria-hidden="true"> · </span>
                <Link to="support" anchor="terms" className="link">
                  {t('footer.terms')}
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>

      <OrderAside items={items} total={total} />

      <TestPayment
        open={testing}
        total={total}
        method={method}
        onPaid={placeOrder}
        onStop={(outcome) => {
          setTesting(false)
          setNotice(outcome)
        }}
      />
    </main>
  )
}

function OrderAside({ items, total }: { items: BasketItem[]; total: number }) {
  const { t, money, time } = useI18n()
  const describe = useLineDescription()
  const held = Math.min(...items.map((item) => item.heldUntil))
  return (
    <aside aria-labelledby="overview-title" className="bg-surface px-6 py-10 lg:px-10 lg:py-12">
      <div className="lg:sticky lg:top-28 lg:max-w-[28rem]">
        <h2 id="overview-title" className="heading text-[2rem]">
          {t('checkout.overview')}
        </h2>
        <ul className="mt-5 grid gap-2">
          {basketLines(items).map(({ line, ids }) => {
            const description = describe(line)
            return (
              <li key={ids[0]} className="flex items-center gap-4 bg-paper p-4 text-[14px] tabular-nums">
                <span className="block aspect-[5/2] w-24 shrink-0">
                  <LinePic line={line} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">
                    {ids.length > 1 && `${ids.length} × `}
                    {description.line}
                  </span>
                  <span className="block text-ink-soft">{description.size}</span>
                </span>
                <span className="font-bold">{money(linePrice(line) * ids.length)}</span>
              </li>
            )
          })}
        </ul>
        <p className="mt-2 bg-paper px-4 py-3 text-[14px]">
          {t(items.length > 1 ? 'cart.held.plural' : 'cart.held', { time: time(held) })}
        </p>
        <p className="mt-5 flex items-baseline justify-between">
          <span className="text-ink-soft">
            {t('price.total')} <span className="text-[13px]">{t('price.vat')}</span>
          </span>
          <span className="text-[1.6rem] font-extrabold tabular-nums">{money(total)}</span>
        </p>
      </div>
    </aside>
  )
}

// the same four outcomes as mollies test mode
function TestPayment({
  open,
  total,
  method,
  onPaid,
  onStop,
}: {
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
    payTimer.current = window.setTimeout(onPaid, TEST_PAYMENT_MS)
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="test-payment-title"
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) onStop('canceled')
      }}
      className="on-dark m-auto w-[min(30rem,calc(100vw-2rem))] bg-ink p-0 text-paper backdrop:bg-ink/70"
    >
      <div className="p-6 sm:p-9">
        <p className="text-[14px] text-paper/75">{t(method === 'ideal' ? 'checkout.ideal' : 'checkout.creditCard')}</p>
        <h2 id="test-payment-title" className="heading mt-1 text-[2.6rem] text-paper">
          {t('testPayment.title')}
        </h2>
        <p className="mt-4 text-[2rem] font-extrabold tabular-nums">{money(total)}</p>
        {busy ? (
          <p role="status" aria-live="polite" className="mt-8 bg-paper/10 px-4 py-4 font-bold">
            {t('testPayment.busy')}
          </p>
        ) : (
          <>
            <p className="mt-8 font-bold">{t('testPayment.question')}</p>
            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={pay}
                className="flex min-h-14 items-center justify-between bg-paper px-5 font-bold text-ink"
              >
                {t('testPayment.paid')}
                <span aria-hidden="true">→</span>
              </button>
              <div className="grid gap-2 sm:grid-cols-3">
                {(['canceled', 'failed', 'expired'] as const).map((outcome) => (
                  <button
                    key={outcome}
                    type="button"
                    onClick={() => onStop(outcome)}
                    className="min-h-12 bg-paper/10 px-3 text-[15px] transition-colors hover:bg-paper/20"
                  >
                    {t(OUTCOME_LABEL[outcome])}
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
