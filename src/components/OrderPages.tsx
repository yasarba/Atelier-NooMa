import { useEffect, useState, type ReactNode } from 'react'
import { PRODUCT_NAME } from '../data/sofa'
import { useI18n, type Key } from '../lib/i18n'
import { isGift, isLoose, linePrice, priceLines, totalPrice, vatOf } from '../lib/pricing'
import { rearrange } from '../lib/rearrange'
import {
  STATUSES, findOrder, fromIso, loadOrders, loadRecent, orderStatus, orderTotal, useWishes,
  type Country, type Order, type Status,
} from '../lib/shop'
import type { Config, Line, Loose } from '../types'
import { LinePic, SofaArch, WishButton, useLineDescription, useLineLabel } from './Basket'
import { ItemPic } from './ItemPic'
import { partPath } from './Parts'
import { Mark } from './Brand'
import { LANDS } from './Checkout'
import { Link, Placeholder } from './Link'

const STATUS_KEY: Record<Status, Key> = {
  betaald: 'status.betaald',
  klaargezet: 'status.klaargezet',
  onderweg: 'status.onderweg',
  bezorgd: 'status.bezorgd',
}

function useMinuteClock() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(timer)
  }, [])
  return now
}

function usePaymentMethodName() {
  const { t } = useI18n()
  return (order: Order) => t(order.method === 'ideal' ? 'kassa.ideal' : 'kassa.creditcard')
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
      <h1 className="heading max-w-[18ch] text-[2.8rem] lg:text-[3.4rem]">{t('best.onbekend')}</h1>
      <Link to="bestellingen" className="link mt-6 inline-block">{t('best.lijst')}</Link>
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
          <span className={`mt-2 block text-[13px] leading-tight ${i === at ? 'font-bold text-ink' : i < at ? 'text-ink' : 'text-ink-soft'}`}>
            {t(STATUS_KEY[status])}
          </span>
        </li>
      ))}
    </ol>
  )
}

export function OrderStatus({ id }: { id: string | null }) {
  const { t, money, day, date, time } = useI18n()
  const describe = useLineDescription()
  const method = usePaymentMethodName()
  const now = useMinuteClock()
  const [order] = useState(() => findOrder(id))
  if (!order) return <Unknown />

  const status = orderStatus(order, now)
  const total = orderTotal(order)
  const slot = t(order.part === 'ochtend' ? 'kassa.ochtend' : 'kassa.middag').toLowerCase()
  const sofas = order.items.every((line) => !isLoose(line))
  const gifts = order.items.every(isGift)

  return (
    <main className="lg:grid lg:grid-cols-[minmax(0,1fr)_30rem] xl:grid-cols-2">
      <div className="px-6 pb-16 pt-10 lg:px-10 lg:pt-14">
        <div className="max-w-[40rem] lg:ml-auto">
          <p className="text-[15px] text-ink-soft">{t('best.nummer', { nr: order.id })}</p>
          <h1 className="heading mt-2 text-[2.8rem] lg:text-[4rem]">{t(!sofas ? 'best.titel.los' : order.items.length > 1 ? 'best.titel.meer' : 'best.titel')}</h1>
          <p className="mt-4 text-[1.2rem] text-ink-soft">{t('best.dank')}</p>
          <p className="mt-4 bg-chosen px-4 py-3 text-[13px] leading-snug">{t('best.test')}</p>

          <dl className="mt-10 bg-surface px-4 py-2 text-[15px]">
            <div className="grid grid-cols-[7rem_1fr] gap-4 py-2">
              <dt className="font-bold">{t('best.betaling')}</dt>
              <dd className="text-ink-soft">
                {t('best.betaling.tekst', { bedrag: money(total), methode: method(order), datum: `${date(order.paidAt)}, ${time(order.paidAt)}` })}
              </dd>
            </div>
            <div className="grid grid-cols-[7rem_1fr] gap-4 py-2">
              <dt className="font-bold">{t('best.factuur')}</dt>
              <dd>
                <Link to="factuur" order={order.id} className="link">{t('best.factuur.link')}</Link>
              </dd>
            </div>
          </dl>

          {gifts ? (
            <p className="mt-10 bg-surface p-6">{t('bon.mail.lang')}</p>
          ) : (
            <>
              <section aria-labelledby="waar-titel" className="mt-14">
                <h2 id="waar-titel" className="heading text-[2.2rem]">{t(sofas ? 'best.waar' : 'best.waar.los')}</h2>
                <div className="mt-6">
                  <StatusArches status={status} />
                </div>
                <p className="mt-5">
                  {status === 'bezorgd'
                    ? t('best.bezorgd', { dag: day(fromIso(order.day)) })
                    : t('best.verwacht', { dag: day(fromIso(order.day)), dagdeel: slot })}
                </p>
                {status === 'onderweg' && <Placeholder className="link mt-3 inline-block">{t('best.volgen')}</Placeholder>}
              </section>

              <section className="mt-10 bg-surface p-6">
                <h2 className="heading text-[1.9rem]">{t('kassa.persoonlijk')}</h2>
                <p className="mt-2">{t('kassa.persoonlijk.tekst')}</p>
              </section>
            </>
          )}

          <Link to="bestellingen" className="link mt-10 inline-block">{t('best.lijst')}</Link>
        </div>
      </div>

      <aside aria-labelledby="bestelling-titel" className="bg-surface px-6 py-10 lg:px-10 lg:py-14">
        <div className="lg:max-w-[28rem]">
          <h2 id="bestelling-titel" className="heading text-[2rem]">{t('kassa.overzicht')}</h2>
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
            <span className="font-bold">{t('prijs.totaal')} <span className="text-[13px] font-normal text-ink-soft">{t('prijs.btw')}</span></span>
            <span className="font-extrabold tabular-nums">{money(total)}</span>
          </p>
          <div className="mt-8 text-[15px]">
            <p className="font-bold">{t('kassa.adres')}</p>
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
      <Link to="kiezen" config={config} className="group block">
        <SofaArch config={config} />
        <span className="mt-3 block text-[14px] font-bold">{describe(config).line}</span>
        <span className="block text-[14px] tabular-nums text-ink-soft">{pick(PRODUCT_NAME)} · {money(totalPrice(config))}</span>
      </Link>
      {children}
    </li>
  )
}

export function Orders() {
  const { t, money, date } = useI18n()
  const describe = useLineDescription()
  const now = useMinuteClock()
  const [orders] = useState(loadOrders)
  const [recent] = useState(loadRecent)

  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <h1 className="heading text-[2.8rem] lg:text-[4rem]">{t('best.lijst')}</h1>

      {orders.length ? (
        <ul className="mt-8 grid gap-3">
          {orders.map((order) => (
            <li key={order.id} className="flex flex-col gap-4 bg-surface p-5 sm:flex-row sm:items-center sm:gap-6">
              <span className="block aspect-[5/2] w-40 shrink-0">
                <LinePic line={order.items[0]} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] text-ink-soft">{order.id} · {date(order.paidAt)}</p>
                <p className="font-bold">{order.items.map((item) => describe(item).line).join(', ')}</p>
              </div>
              <p className="font-bold sm:w-32">{t(order.items.every(isGift) ? 'bon.status' : STATUS_KEY[orderStatus(order, now)])}</p>
              <p className="font-bold tabular-nums sm:w-24 sm:text-right">{money(orderTotal(order))}</p>
              <p className="flex gap-5 text-[15px]">
                <Link to="bestelling" order={order.id} className="link">{t('lijst.bekijken')}</Link>
                <Link to="factuur" order={order.id} className="link">{t('best.factuur')}</Link>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 max-w-[40rem] bg-surface p-6">
          <p>{t('lijst.leeg')}</p>
          <Link to="kiezen" className="order mt-5">
            <span>{t('held.cta')}</span>
            <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      )}

      {recent.length > 0 && (
        <section aria-labelledby="laatst-titel" className="mt-20">
          <h2 id="laatst-titel" className="heading text-[2.4rem]">{t('lijst.laatst')}</h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {recent.map((config, i) => <DesignCard key={i} config={config} />)}
          </ul>
        </section>
      )}
    </main>
  )
}

export function PartCard({ line, children }: { line: Loose; children?: ReactNode }) {
  const { money } = useI18n()
  const describe = useLineDescription()
  return (
    <li className="flex flex-col">
      <Link to={isGift(line) ? 'cadeaubon' : 'onderdeel'} item={isGift(line) ? undefined : partPath(line)} className="group block">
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

export function Wishlist({ onAdd }: { onAdd: (line: Line) => void }) {
  const { t } = useI18n()
  const { wishes, toggle } = useWishes()

  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <h1 className="heading text-[2.8rem] lg:text-[4rem]">{t('wens.titel')}</h1>
      {wishes.length ? (
        <ul data-lijst className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-8">
          {wishes.map((wish) => {
            const actions = (
              <div className="mt-2 flex items-center justify-between gap-4 text-[14px]">
                <button type="button" onClick={() => onAdd(wish)} className="link font-bold">{t('prijs.mand')}</button>
                <WishButton saved onToggle={() => rearrange(() => toggle(wish))} className="-my-2.5 -mr-3" />
              </div>
            )
            return isLoose(wish)
              ? <PartCard key={JSON.stringify(wish)} line={wish}>{actions}</PartCard>
              : <DesignCard key={JSON.stringify(wish)} config={wish}>{actions}</DesignCard>
          })}
        </ul>
      ) : (
        <div className="mt-8 max-w-[40rem] bg-surface p-6">
          <p>{t('wens.leeg')}</p>
          <Link to="kopen" className="link mt-3 inline-block font-bold">{t('shop.titel')} →</Link>
        </div>
      )}
    </main>
  )
}

export function Invoice({ id }: { id: string | null }) {
  const { t, pick, cents, date } = useI18n()
  const describe = useLineDescription()
  const label = useLineLabel()
  const method = usePaymentMethodName()
  const [order] = useState(() => findOrder(id))
  if (!order) return <Unknown />

  const total = orderTotal(order)
  const excl = total - vatOf(order.items)

  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14 print:p-0">
      <div className="mx-auto max-w-[46rem]">
        <p className="flex flex-wrap gap-6 print:hidden">
          <button type="button" onClick={() => window.print()} className="link">{t('fact.print')}</button>
          <Link to="bestelling" order={order.id} className="link">{t('fact.terug')}</Link>
        </p>

        <article className="mt-6 bg-surface p-6 sm:p-10 print:mt-0 print:bg-transparent print:p-0">
          <header className="flex flex-wrap items-start justify-between gap-6">
            <p className="flex items-center gap-3 font-bold">
              <Mark className="h-9" />
              Atelier NooMaa
            </p>
            <h1 className="heading text-[2.8rem]">{t('best.factuur')}</h1>
          </header>
          <p className="mt-6 bg-chosen px-4 py-2 text-[14px]">{t('fact.voorbeeld')}</p>

          <dl className="mt-8 grid gap-6 text-[15px] sm:grid-cols-2">
            <div>
              <dt className="font-bold">{t('fact.nummer')}</dt>
              <dd className="tabular-nums">{new Date(order.paidAt).getFullYear()}-{order.id.slice(3)}</dd>
              <dt className="mt-3 font-bold">{t('podium.datum')}</dt>
              <dd>{date(order.paidAt)}</dd>
            </div>
            <div>
              <dt className="font-bold">{t('fact.aan')}</dt>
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
                  {isGift(line) && <p className="mt-1 text-[15px] text-ink-soft">{t('bon.btw')}</p>}
                </>
              ) : (
                <>
                  <h2 className="font-bold">{pick(PRODUCT_NAME)} · {describe(line).line}</h2>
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
              <dt className="text-ink-soft">{t('fact.excl')}</dt>
              <dd>{cents(excl)}</dd>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <dt className="text-ink-soft">{t('fact.btw')}</dt>
              <dd>{cents(total - excl)}</dd>
            </div>
            <div className="flex justify-between gap-4 py-1 font-bold">
              <dt>{t('fact.incl')}</dt>
              <dd>{cents(total)}</dd>
            </div>
          </dl>
          <p className="mt-6 text-[14px] text-ink-soft">{t('fact.betaald', { methode: method(order), datum: date(order.paidAt) })}</p>
        </article>
      </div>
    </main>
  )
}
