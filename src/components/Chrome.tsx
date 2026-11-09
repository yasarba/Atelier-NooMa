import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { PRODUCT_NAME } from '../data/sofa'
import { useI18n } from '../lib/i18n'
import { useNav, type Page } from '../lib/route'
import { useWishes } from '../lib/shop'
import type { Lang } from '../types'
import { Mark, Wordmark } from './Brand'
import { BagIcon, ChevronIcon, GlobeIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from './Icon'
import { Link } from './Link'
import { MenuArch } from './MenuArch'
import { SearchInline } from './Search'

type Item = { label: string; to: Page; anchor?: string }

function Languages({ lang, onLang }: { lang: Lang; onLang: (lang: Lang) => void }) {
  const { t } = useI18n()
  return (
    <div role="group" aria-label={t('nav.taal')} className="flex">
      {(['nl', 'en'] as const).map((id) => (
        <button key={id} type="button" aria-pressed={lang === id} onClick={() => onLang(id)} className="switch px-1.5 sm:px-2.5">
          {id}
        </button>
      ))}
    </div>
  )
}

const iconButton = 'icon-button grid size-11 place-items-center transition-colors hover:bg-surface'

function BasketButton({ count, bump = false, onClick }: { count: number; bump?: boolean; onClick: () => void }) {
  const { t } = useI18n()
  return (
    <button type="button" onClick={onClick} aria-label={`${t('nav.mand')} (${count})`} className={iconButton}>
      <BagIcon key={count} count={count} bump={bump} />
    </button>
  )
}

function PageButtons({ bump = false, searching = false, onLeave, onSearch }: {
  bump?: boolean
  searching?: boolean
  onLeave?: (to: Page) => () => void
  onSearch: () => void
}) {
  const { t } = useI18n()
  const { wishes } = useWishes()
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-expanded={searching} onClick={onSearch} aria-label={t('nav.zoeken')}
        className={`${iconButton} ${searching ? 'bg-surface' : ''}`}>
        <SearchIcon />
      </button>
      <Link to="verlanglijst" onClick={onLeave?.('verlanglijst')} className={iconButton}
        aria-label={wishes.length ? t('wens.link', { n: wishes.length }) : t('wens.titel')}>
        <HeartIcon key={wishes.length} count={wishes.length} bump={bump} />
      </Link>
    </>
  )
}

function useScrollAway() {
  const [away, setAway] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      // skip tiny moves and the ios bounce
      if (Math.abs(y - last) < 10 || y > document.documentElement.scrollHeight - window.innerHeight) return
      setAway(y > last && y > 120)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return [away, setAway] as const
}

// both header rows lie over the photo while the hero fills the screen
function useOnPhoto(home: boolean, ref: RefObject<HTMLElement | null>) {
  const [onPhoto, setOnPhoto] = useState(home)

  useLayoutEffect(() => {
    if (!home) {
      setOnPhoto(false)
      return
    }
    const update = () => {
      const height = ref.current?.offsetHeight ?? 65
      setOnPhoto(window.scrollY < Math.max(0, window.innerHeight - height))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [home, ref])

  return home && onPhoto
}

const navLink = 'kop-content flex h-full items-center border-b-2 border-transparent transition-colors hover:border-accent hover:text-accent aria-[current=page]:border-current'

export function Header({ cartCount, lang, onLang, onBasket }: {
  cartCount: number
  lang: Lang
  onLang: (lang: Lang) => void
  onBasket: () => void
}) {
  const { t } = useI18n()
  const { page } = useNav()
  const { wishes } = useWishes()
  const [menu, setMenu] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [top, setTop] = useState(0)
  const [closed, setClosed] = useState(0)
  const [away, setAway] = useScrollAway()
  const ref = useRef<HTMLElement>(null)
  const onPhoto = useOnPhoto(page === 'home', ref)

  // show the bag fill up
  useEffect(() => setAway(false), [cartCount, setAway])

  const show = (open: (on: boolean) => void) => () => {
    if (!menu) setTop(Math.max(0, ref.current?.getBoundingClientRect().top ?? 0))
    open(true)
  }
  const shut = () => setClosed((n) => n + 1)

  return (
    <header ref={ref} data-weg={away || undefined} data-foto={onPhoto || undefined} style={{ viewTransitionName: 'kop' }}
      className={`kop sticky top-0 z-40 border-b transition-colors duration-300 print:hidden ${
        onPhoto ? 'border-transparent bg-transparent text-white' : 'border-line bg-paper text-ink'
      }`}>
      {onPhoto && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10"
          style={{ background: 'linear-gradient(to bottom, rgba(31,28,25,0.42), rgba(31,28,25,0.18) 60%, rgba(31,28,25,0.08))' }} />
      )}
      <div className="kop-content flex h-16 items-center px-4 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:px-8">
        <div className="hidden items-center gap-6 text-[13.5px] lg:flex">
          <LanguageMenu lang={lang} onLang={onLang} />
          <Link to="service" anchor="contact" className="transition-opacity hover:opacity-70">{t('nav.contact')}</Link>
        </div>

        <Link to="home" aria-label={t('nav.home')} className="flex items-center gap-2 lg:justify-self-center">
          <Mark className="h-9" />
          <Wordmark className="h-4" />
        </Link>

        <div className="-mr-2.5 ml-auto flex items-center lg:mr-0 lg:ml-0 lg:justify-self-end">
          <Link to="bestellingen" aria-label={t('nav.bestellingen')} className={`${iconButton} hidden lg:grid`}>
            <UserIcon />
          </Link>
          <button type="button" aria-haspopup="dialog" aria-expanded={searchOpen}
            onClick={() => setSearchOpen((on) => !on)}
            aria-label={t('nav.zoeken')} className={`${iconButton} lg:hidden`}>
            <SearchIcon />
          </button>
          <Link to="verlanglijst" aria-label={wishes.length ? t('wens.link', { n: wishes.length }) : t('wens.titel')} className={iconButton}>
            <HeartIcon count={wishes.length} />
          </Link>
          <BasketButton count={cartCount} bump onClick={onBasket} />
          <button type="button" aria-haspopup="dialog" aria-label={t('nav.menu')} onClick={show(setMenu)}
            className={`${iconButton} lg:hidden`}>
            <MenuIcon key={closed} turn={closed > 0} />
          </button>
        </div>
      </div>

      <DesktopNav onPhoto={onPhoto} />

      {searchOpen && (
        <div className="absolute inset-x-0 top-full z-50 max-h-[min(70svh,32rem)] overflow-y-auto border-b border-line bg-paper/85 px-4 py-4 text-ink shadow-[0_18px_45px_rgba(31,28,25,0.12)] backdrop-blur-md lg:hidden">
          <SearchInline panel autoFocus onDone={() => setSearchOpen(false)} />
        </div>
      )}

      <Sheet open={menu} top={top} label={t('nav.menu')} cartCount={cartCount} onBasket={onBasket}
        onSearch={() => {
          setMenu(false)
          setSearchOpen(true)
        }}
        onShut={shut} onClose={() => setMenu(false)}>
        {(leave) => <MenuLinks open={menu} lang={lang} onLang={onLang} leave={leave} />}
      </Sheet>
    </header>
  )
}

function DesktopNav({ onPhoto }: { onPhoto: boolean }) {
  const { t } = useI18n()
  const { page } = useNav()
  const [openGroup, setOpenGroup] = useState<'kopen' | 'over' | null>(null)
  const nav = useRef<HTMLElement>(null)

  useEffect(() => setOpenGroup(null), [page])

  useEffect(() => {
    if (!openGroup) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenGroup(null)
    }
    const onDown = (e: PointerEvent) => {
      if (nav.current && !nav.current.contains(e.target as Node)) setOpenGroup(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [openGroup])

  const shop = page === 'kopen' || page === 'kiezen' || page === 'onderdelen' || page === 'bank'
  const shopItems = [
    { label: t('nav.kopen.banken'), to: 'kopen' as Page },
    { label: t('nav.kopen.samen'), to: 'kiezen' as Page },
    { label: t('nav.kopen.accessoires'), to: 'onderdelen' as Page },
  ]
  const overItems = [
    { label: t('nav.over'), to: 'verhaal' as Page },
    { label: t('nav.over.faq'), to: 'service' as Page },
  ]

  return (
    <nav ref={nav} aria-label={t('nav.label')} onMouseLeave={() => setOpenGroup(null)}
      className={`hidden border-t transition-colors duration-300 lg:block ${onPhoto ? 'border-transparent' : 'border-line'}`}>
      <ul className="flex h-14 items-center justify-center gap-9 text-[12.5px] font-bold uppercase tracking-[0.16em] xl:gap-12">
        <li className="h-full">
          <Link to="home" aria-current={page === 'home' ? 'page' : undefined} className={navLink}>
            {t('nav.home.kort')}
          </Link>
        </li>

        <NavGroup id="nav-kopen" label={t('nav.kopen')} to="kopen" active={shop}
          open={openGroup === 'kopen'} onOpen={() => setOpenGroup('kopen')}
          onClose={() => setOpenGroup(null)}
          onToggle={() => setOpenGroup((g) => (g === 'kopen' ? null : 'kopen'))} items={shopItems} />

        <NavGroup id="nav-over" label={t('nav.over')} to="verhaal" active={page === 'verhaal' || page === 'service'}
          open={openGroup === 'over'} onOpen={() => setOpenGroup('over')}
          onClose={() => setOpenGroup(null)}
          onToggle={() => setOpenGroup((g) => (g === 'over' ? null : 'over'))} items={overItems} />

        <li className="h-full">
          <Link to="zakelijk" aria-current={page === 'zakelijk' ? 'page' : undefined} className={navLink}>
            {t('balk.zakelijk')}
          </Link>
        </li>

        <li className="h-full">
          <SearchInline dropdown />
        </li>
      </ul>
    </nav>
  )
}

function NavGroup({ id, label, to, active, open, items, onOpen, onToggle, onClose }: {
  id: string
  label: string
  to: Page
  active: boolean
  open: boolean
  items: { label: string; to: Page }[]
  onOpen: () => void
  onToggle: () => void
  onClose: () => void
}) {
  return (
    <li className="relative flex h-full items-center" onMouseEnter={onOpen}>
      <div className="flex h-full items-center gap-1">
        <Link to={to} aria-current={active ? 'page' : undefined} className={navLink}>{label}</Link>
        <button type="button" aria-expanded={open} aria-controls={id} aria-label={`${label} menu`}
          onClick={onToggle} className="grid size-6 place-items-center">
          <ChevronIcon className={`size-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {open && (
        <div id={id} className="nav-drop absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2 text-ink">
          <ul className="min-w-[15rem] rounded-xl border border-line bg-paper p-2 shadow-[0_18px_45px_rgba(31,28,25,0.12)]">
            {items.map((item) => (
              <li key={item.to}>
                <Link to={item.to} onClick={onClose}
                  className="block rounded-lg px-4 py-3 text-[13px] font-bold normal-case tracking-normal transition-colors hover:bg-surface">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  )
}

function LanguageMenu({ lang, onLang }: { lang: Lang; onLang: (lang: Lang) => void }) {
  const options: { id: Lang; label: string }[] = [
    { id: 'nl', label: 'Nederlands' },
    { id: 'en', label: 'English' },
  ]
  const current = options.find((option) => option.id === lang) ?? options[0]

  return (
    <details className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-1.5 transition-opacity hover:opacity-70 [&::-webkit-details-marker]:hidden">
        <GlobeIcon className="size-4" />
        {current.label}
        <ChevronIcon className="size-3.5" />
      </summary>
      <div className="nav-drop absolute left-0 top-full z-50 mt-2 w-36 rounded-xl border border-line bg-paper p-1 text-ink shadow-[0_18px_45px_rgba(31,28,25,0.12)]">
        {options.map((option) => (
          <button key={option.id} type="button" aria-pressed={lang === option.id}
            onClick={(e) => {
              onLang(option.id)
              const details = e.currentTarget.closest('details')
              if (details) details.open = false
            }}
            className="block w-full rounded-lg px-3 py-2 text-left text-[14px] transition-colors hover:bg-surface aria-pressed:font-bold">
            {option.label}
          </button>
        ))}
      </div>
    </details>
  )
}

// top bar lies over the header so the icons dont jump
// onShut: when the fold starts
function Sheet({ open, top, label, cartCount, onBasket, searching = false, onSearch, turn = true, focus, onShut, onClose, children }: {
  open: boolean
  top: number
  label: string
  cartCount: number
  onBasket: () => void
  searching?: boolean
  onSearch?: () => void
  turn?: boolean
  focus?: RefObject<HTMLElement | null>
  onShut: () => void
  onClose: () => void
  children: (leave: (to: Page) => () => void) => ReactNode
}) {
  const { t } = useI18n()
  const { page } = useNav()
  const ref = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [folding, setFolding] = useState(false)

  const close = () => {
    if (!ref.current?.open) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return ref.current.close()
    setFolding(true)
    onShut()
  }
  // another page closes it below
  const leave = (to: Page) => () => to === page && close()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // react skips autofocus
      const first = focus?.current ?? closeRef.current
      first?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open, focus])

  // also on the back button
  useLayoutEffect(() => {
    ref.current?.close()
  }, [page])

  return (
    <dialog ref={ref} aria-label={label}
      onClose={() => {
        if (!folding) onShut()
        setFolding(false)
        onClose()
      }}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => e.target === ref.current && close()}
      style={{ top, height: `calc(100dvh - ${top}px)` }}
      className="m-0 max-h-none w-full max-w-none bg-transparent p-0 text-ink backdrop:bg-transparent">
      <div onAnimationEnd={(e) => e.animationName === 'fold' && ref.current?.close()}
        className={`flex h-full flex-col ${folding ? 'fold' : 'unfold'}`}>
        <div className="flex h-16 shrink-0 items-center bg-paper px-4 lg:px-8">
          <Link to="home" onClick={leave('home')} aria-label={t('nav.home')} className="text-ink">
            <Mark className="h-9 lg:h-10" />
          </Link>
          <div className="-mr-2.5 ml-auto flex">
            <PageButtons onLeave={leave} searching={searching} onSearch={onSearch ?? close} />
            {/* opens over the sheet, except on the mand */}
            <BasketButton count={cartCount} onClick={() => {
              leave('mand')()
              onBasket()
            }} />
            <button ref={closeRef} type="button" onClick={close} aria-label={t('nav.sluiten')} className={iconButton}>
              <MenuIcon cross turn={turn} />
            </button>
          </div>
        </div>
        {children(leave)}
      </div>
    </dialog>
  )
}

function MenuLinks({ open, lang, onLang, leave }: {
  open: boolean
  lang: Lang
  onLang: (lang: Lang) => void
  leave: (to: Page) => () => void
}) {
  const { t, pick } = useI18n()
  const { page } = useNav()
  const { wishes } = useWishes()
  const [photo, setPhoto] = useState(true)
  const [hover, setHover] = useState<Page | null>(null)
  const big: Item[] = [
    { label: pick(PRODUCT_NAME), to: 'kiezen' },
    { label: t('nav.kopen'), to: 'kopen' },
    { label: t('nav.model'), to: '3d' },
    { label: t('nav.huren'), to: 'huren' },
    { label: t('nav.onderdelen'), to: 'onderdelen' },
    { label: t('nav.overons'), to: 'verhaal' },
  ]
  const small: Item[] = [
    { label: t('serv.titel'), to: 'service' },
    { label: t('nav.bestellingen'), to: 'bestellingen' },
    { label: wishes.length ? t('wens.link', { n: wishes.length }) : t('wens.titel'), to: 'verlanglijst' },
    { label: t('balk.zakelijk'), to: 'huren' },
  ]

  useEffect(() => {
    if (!open) setHover(null)
  }, [open])

  const delay = (i: number) => ({ animationDelay: `${120 + i * 40}ms` })
  const current = (item: Item) => ((page === 'bank' ? 'kopen' : page) === item.to && !item.anchor ? 'page' : undefined)

  return (
    <div className="grid flex-1 overflow-y-auto overscroll-contain bg-paper px-4 pb-8 pt-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] lg:gap-16 lg:px-8 lg:pt-6">
      <nav aria-label={t('nav.label')} className="flex flex-col">
        <ul className="grid justify-items-start">
          {big.map((item, i) => (
            <li key={item.label} className="menu-item" style={delay(i)}>
              <Link to={item.to} anchor={item.anchor} onClick={leave(item.to)} aria-current={current(item)}
                onPointerEnter={() => setHover(item.to)} onFocus={() => setHover(item.to)}
                className="heading block px-3 pb-3 pt-3.5 text-[clamp(3rem,13vw,4rem)] transition-colors hover:bg-surface aria-[current=page]:bg-surface lg:text-[clamp(4rem,6.4vw,6.5rem)]">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-auto grid justify-items-start gap-1 pt-8 text-[1.15rem]">
          {small.map((item, i) => (
            <li key={item.label} className="menu-item" style={delay(big.length + i)}>
              <Link to={item.to} onClick={leave(item.to)} aria-current={current(item)}
                className="block px-3 py-2 aria-[current=page]:bg-surface aria-[current=page]:font-bold">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="menu-item mt-6 px-1.5 text-[15px]" style={delay(big.length + small.length)}>
          <Languages lang={lang} onLang={onLang} />
        </div>
      </nav>
      {/* no picture on file:// */}
      {photo && (
        <div className="menu-item arch relative isolate overflow-hidden bg-accent max-lg:hidden" style={delay(2)}>
          <MenuArch page={hover ?? page} open={open} onFail={() => setPhoto(false)} />
        </div>
      )}
    </div>
  )
}
