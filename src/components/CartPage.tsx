import { useState } from 'react'
import { COLORS, MATERIALS, byId } from '../data/sofa'
import { accessories, toneHex } from '../data/products'
import { configCode, DEFAULT_INTERIOR } from '../lib/config'
import { dimensions } from '../lib/geometry'
import { useCart } from '../lib/cart'
import { useI18n } from '../lib/i18n'
import { isLoose, linePrice, totalPrice } from '../lib/pricing'
import type { BasketItem } from '../lib/shop'
import type { Config } from '../types'
import { LinePic, useDescribe } from './Basket'
import { SofaCutout } from './Render'
import { Thumb } from './SofaFront'
import { ProductCard } from './accessories/ProductCard'
import { ItemPic } from './ItemPic'
// Winkelmandpagina gemaakt door : DigiMinds (Thierry C)
export function CartPage({ sofas, parts = [], onRemoveSofa, onRemovePart }: {
  sofas: Config[]
  parts?: BasketItem[]
  onRemoveSofa: (index: number) => void
  onRemovePart?: (id: string) => void
}) {
  const { t, lang, pick, money } = useI18n()
  const { cart, add, remove, decrease } = useCart()
  const describe = useDescribe()
  const [step, setStep] = useState(0)
  const [details, setDetails] = useState({ name: '', email: '', address: '', postalCode: '', city: '' })
  const steps = [t('mand.stap.mand'), t('mand.stap.gegevens'), t('mand.stap.betalen'), t('mand.stap.bevestiging')]

  const accessoryItems = Object.entries(cart)
    .map(([id, quantity]) => ({ product: accessories.find((item) => item.id === id), quantity }))
    .filter((item): item is { product: (typeof accessories)[number]; quantity: number } => Boolean(item.product))
  const accessoryTotal = accessoryItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const sofaTotal = sofas.reduce((sum, sofa) => sum + totalPrice(sofa), 0)
  const partTotal = parts.reduce((sum, item) => sum + linePrice(item.line), 0)
  const total = sofaTotal + accessoryTotal + partTotal
  const isEmpty = sofas.length === 0 && accessoryItems.length === 0 && parts.length === 0


  const saveDetails = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    setDetails({
      name: String(values.get('name') ?? ''),
      email: String(values.get('email') ?? ''),
      address: String(values.get('address') ?? ''),
      postalCode: String(values.get('postalCode') ?? ''),
      city: String(values.get('city') ?? ''),
    })
    setStep(2)
  }

  return (
    <main>
      <section className="relative isolate mx-auto max-w-6xl overflow-hidden px-6 py-12 lg:px-10 lg:py-16">
        <svg className="pointer-events-none absolute right-8 top-8 hidden h-72 w-72 opacity-25 lg:block" viewBox="0 0 280 280" fill="none" aria-hidden="true">
          <path d="M242 18C213 42 161 25 168 58c5 22 61 13 54 39-8 31-100 3-112 33-11 28 77 31 86 54 11 27-67 34-56 63 9 22 70 13 84-8 12-19-20-37-41-28-18 8-15 31 1 38" stroke="var(--wijnrood)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="relative z-10 px-0 py-2 sm:px-3">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-soft">{lang === 'en' ? 'Your selection' : 'Uw selectie'}</p>
        {step > 0 && (
          <ol aria-label={t('mand.stappen')} className="grid grid-cols-4 gap-1.5 text-[12.5px]">
            {steps.map((label, index) => (
              <li
                key={label}
                aria-current={index === step ? 'step' : undefined}
                className={`border-t-2 pt-2 ${index <= step ? 'border-accent font-bold text-ink' : 'border-line text-ink-soft'}`}
              >
                {label}
              </li>
            ))}
          </ol>
        )}

        <h2 id="cart-title" className="heading mt-3 text-[clamp(2.8rem,5vw,4.2rem)]">{t('mand.titel')}</h2>

        {step === 0 && (
          isEmpty ? (
            <div className="mt-8 flex min-h-44 flex-col justify-center border border-line bg-surface/40 px-6 py-8 sm:px-9">
              <span className="mb-3 text-3xl text-accent" aria-hidden="true">♡</span>
              <p className="text-xl font-bold">{t('mand.leeg')}</p>
            </div>
          ) : (
            <ul className="mt-8 space-y-3">
              {sofas.map((sofa, index) => {
                const size = dimensions(sofa)
                const description = `${configCode(sofa)} · ${pick(byId(MATERIALS, sofa.material).label)} · ${pick(byId(COLORS, sofa.color).label)}`
                return (
                  <li key={`${configCode(sofa)}-${index}`} className="flex items-center gap-4 border border-line bg-surface/40 p-3 sm:gap-6 sm:p-5">
                    <span className="block aspect-[5/2] w-28 shrink-0 bg-paper sm:w-36">
                      <SofaCutout interior={DEFAULT_INTERIOR} config={sofa} aspect={5 / 2} fallback={<Thumb config={sofa} />} />
                    </span>
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="font-bold">{lang === 'en' ? 'Sofa no. 1' : 'Bank nr. 1'}</p>
                      <p className="text-ink-soft">{description}</p>
                      <p className="text-xs text-ink-soft">{size.width} × {size.depth} cm</p>
                      <button type="button" onClick={() => onRemoveSofa(index)} className="link mt-1 text-xs text-ink-soft">{t('mand.weg')}</button>
                    </div>
                    <span className="shrink-0 font-bold tabular-nums">{money(totalPrice(sofa))}</span>
                  </li>
                )
              })}
              {parts.filter((item) => isLoose(item.line)).map((item) => {
                const description = describe(item.line)
                return <li key={item.id} className="flex items-center gap-4 border border-line bg-surface/40 p-3 sm:gap-6 sm:p-5">
                  <span className="block aspect-[5/2] w-28 shrink-0 bg-paper p-2 sm:w-36"><LinePic line={item.line} /></span>
                  <div className="min-w-0 flex-1 text-sm"><p className="font-bold">{description.line}</p><p className="text-ink-soft">{description.size}</p>
                    <button type="button" onClick={() => onRemovePart?.(item.id)} className="link mt-1 text-xs text-ink-soft">{t('mand.weg')}</button>
                  </div>
                  <span className="shrink-0 font-bold tabular-nums">{money(linePrice(item.line))}</span>
                </li>
              })}
              {accessoryItems.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center gap-4 border border-line bg-surface/40 p-3 sm:gap-6 sm:p-5">
                  <span className="arch relative h-20 w-16 shrink-0 overflow-hidden border border-line/50 sm:h-24 sm:w-20" style={{ backgroundColor: toneHex(product.tone) }}>
                    {product.part && <ItemPic line={product.part} className="absolute inset-[8%] h-[84%] w-[84%]" />}
                  </span>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-bold">{pick(product.name)}</p>
                    <p className="text-ink-soft">{pick(product.description)}</p>
                    <p className="mt-1 text-xs text-ink-soft">{money(product.price)} {lang === 'en' ? 'each' : 'per stuk'}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <div className="inline-flex items-center border border-line" role="group" aria-label={lang === 'en' ? 'Adjust quantity' : 'Aantal aanpassen'}>
                        <button type="button" onClick={() => decrease(product.id)} aria-label={lang === 'en' ? 'Decrease quantity' : 'Aantal verlagen'} className="h-9 w-9 text-lg hover:bg-surface">−</button>
                        <span aria-live="polite" className="min-w-8 text-center text-sm tabular-nums">{quantity}</span>
                        <button type="button" onClick={() => add(product.id)} aria-label={lang === 'en' ? 'Increase quantity' : 'Aantal verhogen'} className="h-9 w-9 text-lg hover:bg-surface">+</button>
                      </div>
                      <button type="button" onClick={() => remove(product.id)} className="link text-xs text-ink-soft">{t('mand.weg')}</button>
                    </div>
                  </div>
                  <span className="shrink-0 font-bold tabular-nums">{money(product.price * quantity)}</span>
                </li>
              ))}
            </ul>
          )
        )}

        {step === 1 && (
          <form onSubmit={saveDetails} className="mt-6 space-y-5">
            <p className="text-sm text-ink-soft">{lang === 'en' ? 'Enter your contact and delivery details.' : 'Vul uw contact- en bezorggegevens in.'}</p>
            <label className="block text-sm font-bold">{lang === 'en' ? 'Name' : 'Naam'}
              <input name="name" required autoComplete="name" value={details.name} onChange={(event) => setDetails({ ...details, name: event.target.value })} className="mt-2 w-full border border-line bg-paper px-3 py-3 font-normal" />
            </label>
            <label className="block text-sm font-bold">{lang === 'en' ? 'Email address' : 'E-mailadres'}
              <input name="email" type="email" required autoComplete="email" value={details.email} onChange={(event) => setDetails({ ...details, email: event.target.value })} className="mt-2 w-full border border-line bg-paper px-3 py-3 font-normal" />
            </label>
            <label className="block text-sm font-bold">{lang === 'en' ? 'Street and house number' : 'Straat en huisnummer'}
              <input name="address" required autoComplete="street-address" value={details.address} onChange={(event) => setDetails({ ...details, address: event.target.value })} className="mt-2 w-full border border-line bg-paper px-3 py-3 font-normal" />
            </label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-bold">{lang === 'en' ? 'Postal code' : 'Postcode'}
                <input name="postalCode" required autoComplete="postal-code" value={details.postalCode} onChange={(event) => setDetails({ ...details, postalCode: event.target.value })} className="mt-2 w-full border border-line bg-paper px-3 py-3 font-normal" />
              </label>
              <label className="block text-sm font-bold">{lang === 'en' ? 'City' : 'Plaats'}
                <input name="city" required autoComplete="address-level2" value={details.city} onChange={(event) => setDetails({ ...details, city: event.target.value })} className="mt-2 w-full border border-line bg-paper px-3 py-3 font-normal" />
              </label>
            </div>
            <div className="flex justify-between gap-4 border-t border-line pt-4">
              <button type="button" onClick={() => setStep(0)} className="link text-sm">{lang === 'en' ? 'Back to basket' : 'Terug naar mand'}</button>
              <button type="submit" className="order max-w-xs"><span>{lang === 'en' ? 'Continue to payment' : 'Verder naar betalen'}</span><span aria-hidden="true">→</span></button>
            </div>
          </form>
        )}

        {step === 2 && (
          <section className="mt-6" aria-labelledby="payment-step-title">
            <h3 id="payment-step-title" className="text-lg font-bold">{lang === 'en' ? 'Payment' : 'Betalen'}</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              {lang === 'en'
                ? 'Payment will continue securely through Mollie. This prototype is not connected to the payment service yet, so no payment will be started.'
                : 'Betalen gaat straks veilig via Mollie. Deze prototypepagina is nog niet gekoppeld aan de betaaldienst; er wordt dus nog geen betaling gestart.'}
            </p>
            <div className="mt-5 border-y border-line py-4 text-sm">
              <p className="font-bold">{details.name}</p>
              <p className="text-ink-soft">{details.email}</p>
              <p className="text-ink-soft">{details.address}, {details.postalCode} {details.city}</p>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-ink-soft">{t('prijs.totaal')} <span className="text-[13px]">{t('prijs.btw')}</span></span>
              <span className="text-xl font-extrabold tabular-nums">{money(total)}</span>
            </div>
            <div className="mt-6 flex justify-between gap-4 border-t border-line pt-4">
              <button type="button" onClick={() => setStep(1)} className="link text-sm">{lang === 'en' ? 'Back to details' : 'Terug naar gegevens'}</button>
              <button type="button" onClick={() => setStep(3)} className="order max-w-xs"><span>{lang === 'en' ? 'Preview confirmation' : 'Voorbeeldbevestiging'}</span><span aria-hidden="true">→</span></button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="mt-6" aria-labelledby="confirmation-step-title">
            <h3 id="confirmation-step-title" className="text-lg font-bold">{lang === 'en' ? 'Checkout preview' : 'Voorbeeld van de bevestiging'}</h3>
            <p className="mt-3 border-l-2 border-copper pl-3 text-sm leading-relaxed">
              {lang === 'en'
                ? 'This is only a preview. No order has been created and no payment has been processed.'
                : 'Dit is alleen een voorbeeld. Er is nog geen bestelling aangemaakt en er is geen betaling verwerkt.'}
            </p>
            <div className="mt-5 border-y border-line py-4 text-sm">
              <p className="font-bold">{details.name}</p>
              <p className="text-ink-soft">{details.email}</p>
              <p className="text-ink-soft">{details.address}, {details.postalCode} {details.city}</p>
              <p className="mt-3 font-bold">{money(total)}</p>
            </div>
            <button type="button" onClick={() => setStep(0)} className="order mt-6"><span>{lang === 'en' ? 'Close preview' : 'Voorbeeld sluiten'}</span><span aria-hidden="true">→</span></button>
          </section>
        )}

        {step === 0 && isEmpty && (
          <button type="button" disabled className="order mt-6 w-fit min-w-56 max-w-xs gap-6 opacity-50">
            <span>{t('mand.afrekenen')}</span>
            <span className="arrow" aria-hidden="true">→</span>
          </button>
        )}
        {step === 0 && !isEmpty && (
          <div className="mt-6 flex flex-col gap-5 border border-line bg-surface/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-soft">{lang === 'en' ? 'Order total' : 'Totaal van uw bestelling'}</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-[1.75rem] font-extrabold tabular-nums">{money(total)}</span>
                <span className="text-sm text-ink-soft">{t('prijs.btw')}</span>
              </div>
            </div>
            <button type="button" onClick={() => setStep(1)} className="order mt-0 w-fit min-w-56 max-w-xs gap-6 px-5">
              <span>{t('mand.afrekenen')}</span>
              <span className="arrow" aria-hidden="true">→</span>
            </button>
          </div>
        )}
        {step === 1 && !isEmpty && (
          <div className="mt-6 flex items-baseline justify-between border-t border-line pt-4">
            <span className="text-ink-soft">{t('prijs.totaal')} <span className="text-[13px]">{t('prijs.btw')}</span></span>
            <span className="text-[1.6rem] font-extrabold tabular-nums">{money(total)}</span>
          </div>
        )}
        {step === 0 && (
          <div className="mt-8 border-t border-line pt-5">
            <p className="text-sm text-ink-soft">{lang === 'en' ? 'Already have an account?' : 'Heeft u al een account?'}</p>
            <button type="button" className="link mt-2 text-sm font-bold">{lang === 'en' ? 'Log in' : 'Inloggen'}</button>
          </div>
        )}
        </div>
      </section>
      <section className="border-t border-line px-6 py-12 lg:px-10 lg:py-16" aria-labelledby="cart-recommendations-title">
        <div className="mx-auto max-w-6xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-soft">{lang === 'en' ? 'For a little extra comfort' : 'Maak het helemaal af'}</p>
        <h2 id="cart-recommendations-title" className="heading mt-3 text-[2.4rem]">{lang === 'en' ? 'You might also like' : 'Misschien ook interessant'}</h2>
        <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-8">
          {accessories.slice(0, 4).map((product, index) => (
            <li key={product.id}><ProductCard product={product} delay={index * 60} /></li>
          ))}
        </ul>
        </div>
      </section>
    </main>
  )
}
