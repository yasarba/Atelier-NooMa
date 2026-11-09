import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { PRODUCT_NAME } from '../data/sofa'
import { useI18n } from '../lib/i18n'
import { useNav, type Page } from '../lib/route'
import { useWishes } from '../lib/shop'
import type { Lang } from '../types'
import { Mark } from './Brand'
import { BagIcon, HeartIcon, MenuIcon, PlayIcon, SearchIcon } from './Icon'
import { Link } from './Link'
import { MenuArch } from './MenuArch'
import { SearchPanel } from './Search'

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

const iconButton = 'grid size-11 place-items-center transition-colors hover:bg-surface'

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

function useOnPhoto(home: boolean) {
  const [onPhoto, setOnPhoto] = useState(true)

  useEffect(() => {
    if (!home) return
    const update = () => setOnPhoto(window.scrollY < window.innerHeight - 64)
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [home])

  return home && onPhoto
}

export function Header({ cartCount, lang, onLang, onBasket }: {
  cartCount: number
  lang: Lang
  onLang: (lang: Lang) => void
  onBasket: () => void
}) {
  const { t } = useI18n()
  const { page } = useNav()
  const onPhoto = useOnPhoto(page === 'home')
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const [film, setFilm] = useState(false)
  const [top, setTop] = useState(0)
  const [closed, setClosed] = useState(0)
  const [away, setAway] = useScrollAway()
  const ref = useRef<HTMLElement>(null)
  const input = useRef<HTMLInputElement>(null)

  // show the bag fill up
  useEffect(() => setAway(false), [cartCount, setAway])

  const show = (open: (on: boolean) => void) => () => {
    if (!menu) setTop(Math.max(0, ref.current?.getBoundingClientRect().top ?? 0))
    open(true)
  }
  const shut = () => setClosed((n) => n + 1)

  return (
    <header ref={ref} data-weg={away || undefined} style={{ viewTransitionName: 'kop' }}
      className={`kop sticky top-0 z-40 transition-colors duration-300 print:hidden ${onPhoto ? 'bg-transparent' : 'bg-paper'}`}>
      <div className="flex h-16 items-center px-4 lg:px-8">
        <Link to="home" aria-label={t('nav.home')} className="text-ink">
          <Mark className="h-9 lg:h-10" />
        </Link>
        {/* dark doorway behind the icons on desktop */}
        <div className={`-mr-2.5 ml-auto flex transition-colors duration-300 ${onPhoto ? 'lg:bg-paper' : ''}`}>
          <PageButtons bump onSearch={show(setSearch)} />
          <BasketButton count={cartCount} bump onClick={onBasket} />
          <button type="button" aria-haspopup="dialog" aria-expanded={film} aria-label={t('nav.film')}
            onClick={() => setFilm(true)} className={`${iconButton} ${film ? 'bg-surface' : ''}`}>
            <PlayIcon />
          </button>
          <button type="button" aria-haspopup="dialog" aria-label={t('nav.menu')} onClick={show(setMenu)} className={iconButton}>
            <MenuIcon key={closed} turn={closed > 0} />
          </button>
        </div>
      </div>
      <Sheet open={menu} top={top} label={t('nav.menu')} cartCount={cartCount} onBasket={onBasket}
        onSearch={show(setSearch)} onShut={shut} onClose={() => setMenu(false)}>
        {(leave) => <MenuLinks open={menu} lang={lang} onLang={onLang} leave={leave} />}
      </Sheet>
      {/* already a cross over the menu */}
      <Sheet open={search} top={top} label={t('nav.zoeken')} cartCount={cartCount} onBasket={onBasket} searching turn={!menu}
        focus={input} onShut={shut} onClose={() => setSearch(false)}>
        {(leave) => (
          <div className="relative flex-1 overflow-y-auto overscroll-contain bg-paper px-4 lg:px-8">
            <SearchPanel input={input} onLeave={leave} />
          </div>
        )}
      </Sheet>
      <PromoDialog open={film} onClose={() => setFilm(false)} />
    </header>
  )
}

function PromoDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog ref={ref} aria-labelledby="promo-title" onClose={onClose}
      onClick={(event) => event.target === ref.current && ref.current?.close()}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-3xl border-0 bg-paper p-0 text-ink shadow-2xl backdrop:bg-black/60">
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <h2 id="promo-title" className="heading text-2xl">{t('film.titel')}</h2>
        <button type="button" aria-label={t('nav.sluiten')} onClick={() => ref.current?.close()}
          className="grid size-11 shrink-0 place-items-center text-2xl leading-none transition-colors hover:bg-surface">
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      {open && (
        <video autoPlay muted controls playsInline poster="./renders/modern/video/breed.webp"
          className="block aspect-video w-full bg-black">
          <source src="./renders/modern/video/breed-av1.mp4" type='video/mp4; codecs="av01.0.08M.10"' />
          <source src="./renders/modern/video/breed.mp4" type="video/mp4" />
        </video>
      )}
    </dialog>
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
    { label: t('voet.opstellingen'), to: 'kopen' },
    { label: t('nav.huren'), to: 'huren' },
    { label: t('nav.onderdelen'), to: 'onderdelen' },
    { label: t('nav.overons'), to: 'verhaal' },
  ]
  const small: Item[] = [
    { label: t('serv.titel'), to: 'service' },
    { label: t('nav.bestellingen'), to: 'bestellingen' },
    { label: wishes.length ? t('wens.link', { n: wishes.length }) : t('wens.titel'), to: 'verlanglijst' },
    { label: t('balk.zakelijk'), to: 'zakelijk' },
  ]

  useEffect(() => {
    if (!open) setHover(null)
  }, [open])

  const delay = (i: number) => ({ animationDelay: `${120 + i * 40}ms` })
  const current = (item: Item) => (page === item.to && !item.anchor ? 'page' : undefined)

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
