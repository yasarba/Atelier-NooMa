import { useI18n } from '../lib/i18n'
import { useNav, type Page } from '../lib/route'
import { useCart } from '../lib/cart'
import { useWishlist } from '../lib/wishlist'
import type { Lang } from '../types'
import { Mark, Wordmark } from './Brand'
import { HeartIcon } from './Heart'
import { Link } from './Link'
import { CartIcon } from './Cart'

export function Header({ cartCount, lang, onLang, onBasket }: {
  cartCount: number
  lang: Lang
  onLang: (lang: Lang) => void
  onBasket: () => void
}) {
  const { t } = useI18n()
  const { page } = useNav()
  const { ids: wishlist } = useWishlist()
  const { count: cartItems } = useCart()
  const steps: { label: string; to: Page; anchor?: string }[] = [
    { label: t('nav.ontdekken'), to: 'home' },
    { label: t('nav.kiezen'), to: 'kiezen' },
    { label: t('nav.kopen'), to: 'kopen' },
    { label: t('nav.huren'), to: 'huren' },
    { label: t('nav.accessoires'), to: 'accessoires' },
  ]
  const current = page === 'home' ? 0 : page === 'kiezen' ? 1 : page === 'kopen' ? 2 : page === 'huren' ? 3 : page === 'accessoires' ? 4 : -1

  return (
    <header className="border-b border-line bg-paper">
      <div className="flex h-16 items-center gap-3 px-4 lg:gap-6 lg:px-8">
        <Link to="home" aria-label={t('nav.home')} className="flex shrink-0 items-center gap-3 text-ink">
          <Mark className="h-8 lg:h-9" />
          <Wordmark className="h-8 max-md:hidden lg:h-9" />
        </Link>
        <nav aria-label={t('nav.label')} className="mx-auto">
          <ol className="flex items-center gap-2 text-[12px] sm:gap-5 sm:text-[14px] lg:gap-8 lg:text-[15px]">
            {steps.map((step, i) => (
              <li key={step.label}>
                <Link to={step.to} anchor={step.anchor} aria-current={i === current ? 'step' : undefined}
                  className="block border-b-2 border-transparent py-1.5 text-ink-soft hover:text-ink aria-[current=step]:border-accent aria-[current=step]:font-bold aria-[current=step]:text-ink">
                  {step.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <div className="flex shrink-0 items-center gap-3 text-[14px] sm:gap-6 sm:text-[15px]">
          <Link to="home" anchor="over-ons" className="link max-lg:hidden">
            {t('nav.overons')}
          </Link>
          <div role="group" aria-label={t('nav.taal')} className="flex gap-2.5">
            {(['nl', 'en'] as const).map((id) => (
              <button key={id} type="button" aria-pressed={lang === id} onClick={() => onLang(id)} className="switch">
                {id.toUpperCase()}
              </button>
            ))}
          </div>
          <Link to="verlanglijst" aria-current={page === 'verlanglijst' ? 'page' : undefined} className="flex items-center gap-1.5 font-bold hover:text-accent" title={t('nav.verlanglijst')}>
            <HeartIcon className="h-4 w-4" />
            <span className="max-md:hidden">{t('nav.verlanglijst')}</span>
            <span className="tabular-nums">({wishlist.length})</span>
          </Link>
          
          <button type="button" onClick={onBasket} className="font-bold flex items-center gap-1.5">
            <CartIcon className="h-4 w-4" />
             <span className="tabular-nums">({cartCount + cartItems})</span>
          </button>
 
        </div>
      </div>
    </header>
  )
}

export function TopBar() {
  const { t } = useI18n()
  return (
    <div className="on-dark bg-ink text-[12.5px] text-paper sm:text-[13px]">
      <div className="grid h-9 grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 lg:px-8">
        <span />
        <p className="truncate text-center">
          <span className="sm:hidden">{t('balk.kort')}</span>
          <span className="max-sm:hidden">{t('balk.belofte')}</span>
        </p>
        <p className="flex justify-end gap-2 max-md:hidden">
          <span className="font-bold">{t('balk.particulier')}</span>
          <span aria-hidden="true">/</span>
          <Link to="home" anchor="zakelijk" className="underline-offset-4 hover:underline">
            {t('balk.zakelijk')}
          </Link>
        </p>
      </div>
    </div>
  )
}
