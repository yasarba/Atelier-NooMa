import { useEffect, useState, type ReactNode } from 'react'
import { useParams } from 'react-router'
import { PRODUCT_NAME } from '../data/sofa'
import { useBasket } from '../hooks/useBasket'
import { useI18n, type Key } from '../lib/i18n'
import { isGift, isLoose, linePrice, priceLines, totalPrice, vatOf } from '../lib/pricing'
import { rearrange } from '../lib/rearrange'
import type { GoOptions, Page } from '../lib/route'
import { MINUTE_MS } from '../lib/time'
import {
  STATUSES,
  findOrder,
  fromIso,
  loadOrders,
  loadRecent,
  orderDigits,
  orderStatus,
  orderTotal,
  useWishes,
  type Country,
  type Order,
  type Status,
} from '../lib/shop'
import type { Config, Loose } from '../types'
import { LinePic, SofaArch, WishButton, useLineDescription, useLineLabel } from './Basket'
import { ItemPic } from './ItemPic'
import { Mark } from './Brand'
import { LANDS } from './Checkout'
import { Link, Placeholder } from './Link'
import { PageTitle } from './PageTitle'

function statusLook(index: number, current: number) {
  if (index === current) return 'font-bold text-ink'
  if (index < current) return 'text-ink'
  return 'text-ink-soft'
}

function orderTitleKey(hasOnlySofas: boolean, itemCount: number) {
  if (!hasOnlySofas) return 'order.title.parts'
  if (itemCount > 1) return 'order.title.plural'
  return 'order.title'
}

const STATUS_KEY: Record<Status, Key> = {
  paid: 'status.paid',
  ready: 'status.ready',
  inTransit: 'status.inTransit',
  delivered: 'status.delivered',
}

function useMinuteClock() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), MINUTE_MS)
    return () => window.clearInterval(timer)
  }, [])
  return now
}

function usePaymentMethodName() {
  const { t } = useI18n()
  return (order: Order) => t(order.method === 'ideal' ? 'checkout.ideal' : 'checkout.creditCard')
}

function CountryLine({ country }: { country?: Country }) {
  const { t } = useI18n()
  if (!country || country === 'NL') return null
  return (
    <>
      <br />
      {t(LANDS[country])}
    </>
  )
}

function Unknown() {
  const { t } = useI18n()
  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <h1 className="heading max-w-[18ch] text-[2.8rem] lg:text-[3.4rem]">{t('order.unknown')}</h1>
      <Link to="orders" className="link mt-6 inline-block">
        {t('order.list')}
      </Link>
    </main>
  )
}

function StatusArches({ status }: { status: Status }) {
  const { t } = useI18n()
  const at = STATUSES.indexOf(status)
  return (
    <ol className="grid grid-cols-4 gap-2 sm:gap-3">
      {STATUSES.map((status, i) => (
        <li key={status} aria-current={i === at ? 'step' : undefined}>
          <span aria-hidden="true" className={`arch block h-12 sm:h-16 ${i <= at ? 'bg-accent' : 'bg-surface'}`} />
          <span className={`mt-2 block text-[13px] leading-tight ${statusLook(i, at)}`}>{t(STATUS_KEY[status])}</span>
        </li>
      ))}
    </ol>
  )
}

export function OrderPage() {
  const { t, money, day, date, time } = useI18n()
  const { orderId = null } = useParams()
  const describe = useLineDescription()
  const method = usePaymentMethodName()
  const now = useMinuteClock()
  const order = findOrder(orderId)
  const title = t('order.number', { number: orderId ?? '' })

  if (!order) {
    return (
      <>
        <PageTitle name={title} />
        <Unknown />
      </>
    )
  }

  const status = orderStatus(order, now)
  const total = orderTotal(order)
  const slot = t(order.part === 'morning' ? 'checkout.morning' : 'checkout.afternoon').toLowerCase()
  const hasOnlySofas = order.items.every((line) => !isLoose(line))
  const gifts = order.items.every(isGift)

  return (
    <main className="lg:grid lg:grid-cols-[minmax(0,1fr)_30rem] xl:grid-cols-2">
      <PageTitle name={title} />
      <div className="px-6 pb-16 pt-10 lg:px-10 lg:pt-14">
        <div className="max-w-[40rem] lg:ml-auto">
          <p className="text-[15px] text-ink-soft">{t('order.number', { number: order.id })}</p>
          <h1 className="heading mt-2 text-[2.8rem] lg:text-[4rem]">
            {t(orderTitleKey(hasOnlySofas, order.items.length))}
          </h1>
          <p className="mt-4 text-[1.2rem] text-ink-soft">{t('order.thanks')}</p>
          <p className="mt-4 bg-chosen px-4 py-3 text-[13px] leading-snug">{t('order.test')}</p>

          <dl className="mt-10 bg-surface px-4 py-2 text-[15px]">
            <div className="grid grid-cols-[7rem_1fr] gap-4 py-2">
              <dt className="font-bold">{t('order.payment')}</dt>
              <dd className="text-ink-soft">
                {t('order.payment.text', {
                  amount: money(total),
                  method: method(order),
                  date: `${date(order.paidAt)}, ${time(order.paidAt)}`,
                })}
              </dd>
            </div>
            <div className="grid grid-cols-[7rem_1fr] gap-4 py-2">
              <dt className="font-bold">{t('order.invoice')}</dt>
              <dd>
                <Link to="invoice" orderId={order.id} className="link">
                  {t('order.invoice.link')}
                </Link>
              </dd>
            </div>
          </dl>

          {gifts ? (
            <p className="mt-10 bg-surface p-6">{t('giftCard.mail.long')}</p>
          ) : (
            <>
              <section aria-labelledby="where-title" className="mt-14">
                <h2 id="where-title" className="heading text-[2.2rem]">
                  {t(hasOnlySofas ? 'order.where' : 'order.where.parts')}
                </h2>
                <div className="mt-6">
                  <StatusArches status={status} />
                </div>
                <p className="mt-5">
                  {status === 'delivered'
                    ? t('order.delivered', { day: day(fromIso(order.day)) })
                    : t('order.expected', { day: day(fromIso(order.day)), dayPart: slot })}
                </p>
                {status === 'inTransit' && (
                  <Placeholder className="link mt-3 inline-block">{t('order.track')}</Placeholder>
                )}
              </section>

              <section className="mt-10 bg-surface p-6">
                <h2 className="heading text-[1.9rem]">{t('checkout.inPerson')}</h2>
                <p className="mt-2">{t('checkout.inPerson.text')}</p>
              </section>
            </>
          )}

          <Link to="orders" className="link mt-10 inline-block">
            {t('order.list')}
          </Link>
        </div>
      </div>

      <aside aria-labelledby="order-summary-title" className="bg-surface px-6 py-10 lg:px-10 lg:py-14">
        <div className="lg:max-w-[28rem]">
          <h2 id="order-summary-title" className="heading text-[2rem]">
            {t('checkout.overview')}
          </h2>
          <ul className="mt-5 grid gap-6">
            {order.items.map((line, i) => {
              const description = describe(line)
              return (
                <li key={i}>
                  <span className="block bg-paper px-6 py-4">
                    <span className="mx-auto block aspect-[5/2] w-full max-w-[18rem]">
                      <LinePic line={line} />
                    </span>
                  </span>
                  <p className="mt-3 flex items-baseline justify-between gap-4 text-[15px] tabular-nums">
                    <span className="font-bold">{description.line}</span>
                    <span>{money(linePrice(line))}</span>
                  </p>
                  <p className="text-[14px] text-ink-soft">{description.size}</p>
                </li>
              )
            })}
          </ul>
          <p className="mt-6 flex items-baseline justify-between bg-paper px-4 py-3">
            <span className="font-bold">
              {t('price.total')} <span className="text-[13px] font-normal text-ink-soft">{t('price.vat')}</span>
            </span>
            <span className="font-extrabold tabular-nums">{money(total)}</span>
          </p>
          <div className="mt-8 text-[15px]">
            <p className="font-bold">{t('checkout.address')}</p>
            <p className="mt-1 text-ink-soft">
              {order.customer.name}
              <br />
              {order.customer.street}
              <br />
              {order.customer.postcode.toUpperCase()} {order.customer.city}
              <CountryLine country={order.customer.country} />
              <br />
              {order.customer.email}
            </p>
          </div>
        </div>
      </aside>
    </main>
  )
}

function DesignCard({ config, children }: { config: Config; children?: ReactNode }) {
  const { money, pick } = useI18n()
  const describe = useLineDescription()
  return (
    <li>
      <Link to="configurator" config={config} className="group block">
        <SofaArch config={config} />
        <span className="mt-3 block text-[14px] font-bold">{describe(config).line}</span>
        <span className="block text-[14px] tabular-nums text-ink-soft">
          {pick(PRODUCT_NAME)} · {money(totalPrice(config))}
        </span>
      </Link>
      {children}
    </li>
  )
}

export function OrdersPage() {
  const { t, money, date } = useI18n()
  const describe = useLineDescription()
  const now = useMinuteClock()
  const [orders] = useState(loadOrders)
  const [recent] = useState(loadRecent)

  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <PageTitle name={t('order.list')} />
      <h1 className="heading text-[2.8rem] lg:text-[4rem]">{t('order.list')}</h1>

      {orders.length ? (
        <ul className="mt-8 grid gap-3">
          {orders.map((order) => (
            <li key={order.id} className="flex flex-col gap-4 bg-surface p-5 sm:flex-row sm:items-center sm:gap-6">
              <span className="block aspect-[5/2] w-40 shrink-0">
                <LinePic line={order.items[0]} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] text-ink-soft">
                  {order.id} · {date(order.paidAt)}
                </p>
                <p className="font-bold">{order.items.map((item) => describe(item).line).join(', ')}</p>
              </div>
              <p className="font-bold sm:w-32">
                {t(order.items.every(isGift) ? 'giftCard.status' : STATUS_KEY[orderStatus(order, now)])}
              </p>
              <p className="font-bold tabular-nums sm:w-24 sm:text-right">{money(orderTotal(order))}</p>
              <p className="flex gap-5 text-[15px]">
                <Link to="order" orderId={order.id} className="link">
                  {t('orders.view')}
                </Link>
                <Link to="invoice" orderId={order.id} className="link">
                  {t('order.invoice')}
                </Link>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 max-w-[40rem] bg-surface p-6">
          <p>{t('orders.empty')}</p>
          <Link to="configurator" className="order mt-5">
            <span>{t('hero.cta')}</span>
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      )}

      {recent.length > 0 && (
        <section aria-labelledby="recent-title" className="mt-20">
          <h2 id="recent-title" className="heading text-[2.4rem]">
            {t('orders.recent')}
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {recent.map((config, i) => (
              <DesignCard key={i} config={config} />
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}

export function PartCard({ line, children }: { line: Loose; children?: ReactNode }) {
  const { money } = useI18n()
  const describe = useLineDescription()
  // gift cards have their own page, the rest open on their part page
  const target: GoOptions & { to: Page } = isGift(line) ? { to: 'giftCard' } : { to: 'part', line }
  return (
    <li className="flex flex-col">
      <Link {...target} className="group block">
        <span className="arch relative block aspect-[4/5] overflow-hidden bg-surface">
          <span className="absolute inset-x-[8%] bottom-[8%] top-[22%]">
            <ItemPic line={line} className="h-full w-full" />
          </span>
        </span>
        <span className="mt-3 block text-[14px] font-bold">{describe(line).line}</span>
        <span className="block text-[14px] tabular-nums text-ink-soft">{money(linePrice(line))}</span>
      </Link>
      {children}
    </li>
  )
}

export function WishlistPage() {
  const { t } = useI18n()
  const { add } = useBasket()
  const { wishes, toggle } = useWishes()

  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <PageTitle name={t('wishlist.title')} />
      <h1 className="heading text-[2.8rem] lg:text-[4rem]">{t('wishlist.title')}</h1>
      {wishes.length ? (
        <ul data-list className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-8">
          {wishes.map((wish) => {
            const actions = (
              <div className="mt-2 flex items-center justify-between gap-4 text-[14px]">
                <button type="button" onClick={() => add(wish)} className="link font-bold">
                  {t('price.addToCart')}
                </button>
                <WishButton saved onToggle={() => rearrange(() => toggle(wish))} className="-my-2.5 -mr-3" />
              </div>
            )
            return isLoose(wish) ? (
              <PartCard key={JSON.stringify(wish)} line={wish}>
                {actions}
              </PartCard>
            ) : (
              <DesignCard key={JSON.stringify(wish)} config={wish}>
                {actions}
              </DesignCard>
            )
          })}
        </ul>
      ) : (
        <div className="mt-8 max-w-[40rem] bg-surface p-6">
          <p>{t('wishlist.empty')}</p>
          <Link to="shop" className="link mt-3 inline-block font-bold">
            {t('shop.title')} →
          </Link>
        </div>
      )}
    </main>
  )
}

export function InvoicePage() {
  const { t, pick, cents, date } = useI18n()
  const { orderId = null } = useParams()
  const describe = useLineDescription()
  const label = useLineLabel()
  const method = usePaymentMethodName()
  const order = findOrder(orderId)
  const title = `${t('order.invoice')} ${orderId ?? ''}`

  if (!order) {
    return (
      <>
        <PageTitle name={title} />
        <Unknown />
      </>
    )
  }

  const total = orderTotal(order)
  const excl = total - vatOf(order.items)

  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14 print:p-0">
      <PageTitle name={title} />
      <div className="mx-auto max-w-[46rem]">
        <p className="flex flex-wrap gap-6 print:hidden">
          <button type="button" onClick={() => window.print()} className="link">
            {t('invoice.print')}
          </button>
          <Link to="order" orderId={order.id} className="link">
            {t('invoice.back')}
          </Link>
        </p>

        <article className="mt-6 bg-surface p-6 sm:p-10 print:mt-0 print:bg-transparent print:p-0">
          <header className="flex flex-wrap items-start justify-between gap-6">
            <p className="flex items-center gap-3 font-bold">
              <Mark className="h-9" />
              Atelier NooMaa
            </p>
            <h1 className="heading text-[2.8rem]">{t('order.invoice')}</h1>
          </header>
          <p className="mt-6 bg-chosen px-4 py-2 text-[14px]">{t('invoice.example')}</p>

          <dl className="mt-8 grid gap-6 text-[15px] sm:grid-cols-2">
            <div>
              <dt className="font-bold">{t('invoice.number')}</dt>
              <dd className="tabular-nums">
                {new Date(order.paidAt).getFullYear()}-{orderDigits(order.id)}
              </dd>
              <dt className="mt-3 font-bold">{t('stage.date')}</dt>
              <dd>{date(order.paidAt)}</dd>
            </div>
            <div>
              <dt className="font-bold">{t('invoice.to')}</dt>
              <dd>
                {order.customer.name}
                <br />
                {order.customer.street}
                <br />
                {order.customer.postcode.toUpperCase()} {order.customer.city}
                <CountryLine country={order.customer.country} />
                <br />
                {order.customer.email}
              </dd>
            </div>
          </dl>

          {order.items.map((line, i) => (
            <section key={i} className="mt-10">
              {isLoose(line) ? (
                <>
                  <p className="flex justify-between gap-4 font-bold tabular-nums">
                    <span>{describe(line).line}</span>
                    <span>{cents(linePrice(line))}</span>
                  </p>
                  {isGift(line) && <p className="mt-1 text-[15px] text-ink-soft">{t('giftCard.vat')}</p>}
                </>
              ) : (
                <>
                  <h2 className="font-bold">
                    {pick(PRODUCT_NAME)} · {describe(line).line}
                  </h2>
                  <dl className="mt-2 text-[15px] tabular-nums">
                    {priceLines(line).map((part) => (
                      <div key={part.key} className="flex justify-between gap-4 py-1">
                        <dt className="text-ink-soft">{label(line, part.key)}</dt>
                        <dd>{cents(part.amount)}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              )}
            </section>
          ))}

          <dl className="mt-8 bg-paper px-4 py-3 text-[15px] tabular-nums print:px-0">
            <div className="flex justify-between gap-4 py-1">
              <dt className="text-ink-soft">{t('invoice.excl')}</dt>
              <dd>{cents(excl)}</dd>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <dt className="text-ink-soft">{t('invoice.vat')}</dt>
              <dd>{cents(total - excl)}</dd>
            </div>
            <div className="flex justify-between gap-4 py-1 font-bold">
              <dt>{t('invoice.incl')}</dt>
              <dd>{cents(total)}</dd>
            </div>
          </dl>
          <p className="mt-6 text-[14px] text-ink-soft">
            {t('invoice.paid', { method: method(order), date: date(order.paidAt) })}
          </p>
        </article>
      </div>
    </main>
  )
}
