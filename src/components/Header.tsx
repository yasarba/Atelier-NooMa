import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { useI18n } from '../lib/i18n'
import { useNav, type Page } from '../lib/route'
import { useWishes } from '../lib/shop'
import type { Lang } from '../types'
import { Mark, Wordmark } from './Brand'
import {
  BagIcon,
  ChevronIcon,
  CountBadge,
  CrossIcon,
  GlobeIcon,
  HeartIcon,
  MenuIcon,
  PlayIcon,
  SearchIcon,
  UserIcon,
} from './Icon'
import { Link } from './Link'
import { SearchInline } from './Search'

type Group = 'kopen' | 'over'

interface NavItem {
  label: string
  to: Page
}

const LANGS: { code: Lang; label: string; short: string }[] = [
  { code: 'nl', label: 'Nederlands', short: 'NL' },
  { code: 'en', label: 'English', short: 'EN' },
]

const photoGradient: CSSProperties = {
  background: 'linear-gradient(to bottom, rgba(31,28,25,0.42), rgba(31,28,25,0.18) 60%, rgba(31,28,25,0.08))',
}

// both rows lie over the hero photo while it fills the screen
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

const navLink = 'flex h-full items-center gap-1.5 border-b-2 border-transparent text-[12.5px] font-bold uppercase tracking-[0.16em] opacity-75 transition-[opacity,border-color] duration-300 hover:opacity-100 aria-[current=page]:border-current aria-[current=page]:opacity-100'

export default function Header({ cartCount, lang, onLang, onBasket }: {
  cartCount: number
  lang: Lang
  onLang: (lang: Lang) => void
  onBasket: () => void
}) {
  const { t } = useI18n()
  const { page } = useNav()
  const { wishes } = useWishes()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [film, setFilm] = useState(false)
  const [group, setGroup] = useState<Group | null>(null)
  const [hovered, setHovered] = useState(false)
  const ref = useRef<HTMLElement>(null)
  const nav = useRef<HTMLDivElement>(null)
  const onPhoto = useOnPhoto(page === 'home', ref)
  const transparent = onPhoto && !hovered && !menuOpen && !searchOpen && !langOpen && !group

  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0]
  const iconButton = `icon-button relative grid size-10 place-items-center transition-[background-color] sm:size-11 ${transparent ? 'hover:bg-white/15' : 'hover:bg-surface'}`

  const groups: { id: Group; label: string; to: Page; active: boolean; items: NavItem[] }[] = [
    {
      id: 'kopen',
      label: t('nav.kopen'),
      to: 'kopen',
      active: ['kopen', 'kiezen', 'onderdelen', 'bank', 'collecties', 'cadeaubon'].includes(page),
      items: [
        { label: t('nav.kopen.banken'), to: 'kopen' },
        { label: t('nav.kopen.samen'), to: 'kiezen' },
        { label: t('nav.kopen.accessoires'), to: 'onderdelen' },
        { label: t('nav.collecties'), to: 'collecties' },
        { label: t('bon.titel'), to: 'cadeaubon' },
      ],
    },
    {
      id: 'over',
      label: t('nav.over'),
      to: 'verhaal',
      active: ['verhaal', 'service'].includes(page),
      items: [
        { label: t('nav.over'), to: 'verhaal' },
        { label: t('nav.over.faq'), to: 'service' },
      ],
    },
  ]

  const menuItems: NavItem[] = [
    { label: t('nav.home.kort'), to: 'home' },
    ...groups.flatMap((g) => g.items),
    { label: t('balk.zakelijk'), to: 'zakelijk' },
    { label: t('nav.bestellingen'), to: 'bestellingen' },
    { label: t('nav.contact'), to: 'contact' },
  ]

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
    setLangOpen(false)
    setGroup(null)
  }, [page])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenuOpen(false)
      setSearchOpen(false)
      setLangOpen(false)
      setGroup(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!group) return
    const onDown = (e: PointerEvent) => {
      if (nav.current && !nav.current.contains(e.target as Node)) setGroup(null)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [group])

  const toggleSearch = () => {
    setSearchOpen((v) => !v)
    setMenuOpen(false)
    setLangOpen(false)
    setGroup(null)
  }

  const toggleMenu = () => {
    setMenuOpen((v) => !v)
    setSearchOpen(false)
    setLangOpen(false)
    setGroup(null)
  }

  return (
    <header
      ref={ref}
      data-foto={transparent || undefined}
      style={{ viewTransitionName: 'kop' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`kop sticky top-0 z-40 border-b transition-colors duration-300 ${transparent ? 'border-transparent bg-transparent text-white' : 'border-line bg-paper text-ink'}`}
    >
      {transparent && <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={photoGradient} />}

      {/* Slim upper bar */}
      <div className="kop-content">
        <div className="mx-auto grid h-16 w-full max-w-[110rem] grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 sm:px-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-1 sm:gap-3 lg:gap-6">
            <button
              type="button"
              className={`${iconButton} lg:hidden`}
              aria-label={menuOpen ? t('nav.sluiten') : t('nav.menu')}
              aria-expanded={menuOpen}
              onClick={toggleMenu}
            >
              {menuOpen ? <CrossIcon /> : <MenuIcon />}
            </button>

            <div className="relative hidden lg:block">
              <button
                type="button"
                className="flex items-center gap-1 py-2 text-[13px] opacity-80 transition-opacity hover:opacity-100 sm:gap-1.5"
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                aria-label={t('nav.taal')}
                onClick={() => {
                  setLangOpen((v) => !v)
                  setGroup(null)
                }}
              >
                <GlobeIcon className="size-3.5 sm:size-4" />
                <span className="hidden sm:inline">{current.label}</span>
                <span className="sm:hidden">{current.short}</span>
                <ChevronIcon className="size-3.5" />
              </button>

              {langOpen && (
                <>
                  <div className="fixed inset-0 z-40" aria-hidden="true" onClick={() => setLangOpen(false)} />
                  <ul role="listbox" aria-label={t('nav.taal')}
                    className="nav-drop absolute left-0 top-full z-50 mt-2 w-48 border border-line bg-paper p-1 text-ink shadow-[0_18px_45px_rgba(31,28,25,0.14)]">
                    {LANGS.map((l) => (
                      <li key={l.code}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={l.code === lang}
                          onClick={() => {
                            onLang(l.code)
                            setLangOpen(false)
                          }}
                          className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-[14px] transition-colors hover:bg-surface ${l.code === lang ? 'font-bold' : 'text-ink-soft'}`}
                        >
                          <span className="w-6 text-[11px] font-bold tracking-[0.08em] text-ink-soft">{l.short}</span>
                          {l.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            <Link to="contact"
              className="hidden text-[13px] opacity-80 transition-opacity hover:opacity-100 lg:inline">
              {t('nav.contact')}
            </Link>
          </div>

          <div className="flex justify-center">
            <Link to="home" aria-label={t('nav.home')} className="flex items-center gap-1.5 sm:gap-2">
              <Mark className="h-8 sm:h-9 lg:h-10" />
              <Wordmark className="h-3 sm:h-3.5 lg:h-4" />
            </Link>
          </div>

          <div className={`-mr-1 flex items-center justify-end gap-0.5 lg:mr-0 ${transparent ? 'text-white' : 'text-ink'}`}>
            <Link to="bestellingen" aria-label={t('nav.bestellingen')}
              className={`${iconButton} hidden lg:grid`}>
              <UserIcon />
            </Link>

            <button type="button" aria-label={t('nav.zoeken')} aria-expanded={searchOpen}
              onClick={toggleSearch} className={`${iconButton} lg:hidden`}>
              <SearchIcon />
            </button>

            <Link to="verlanglijst"
              aria-label={wishes.length ? t('wens.link', { n: wishes.length }) : t('wens.titel')}
              className={iconButton}>
              <HeartIcon />
              <CountBadge key={wishes.length} count={wishes.length} bump />
            </Link>

            <button type="button" onClick={onBasket} aria-label={`${t('nav.mand')} (${cartCount})`} className={iconButton}>
              <BagIcon />
              <CountBadge key={cartCount} count={cartCount} bump />
            </button>

            <button type="button" aria-haspopup="dialog" aria-expanded={film} aria-label={t('nav.film')}
              onClick={() => setFilm(true)} className={iconButton}>
              <PlayIcon />
            </button>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div ref={nav} onMouseLeave={() => setGroup(null)}
        className={`hidden border-t transition-colors duration-300 lg:block ${transparent ? 'border-transparent' : 'border-line'}`}>
        <nav aria-label={t('nav.label')}
          className={`mx-auto flex h-14 items-center justify-center gap-8 transition-none xl:gap-12 ${transparent ? 'text-white' : 'text-ink'}`}>
          <Link to="home" aria-current={page === 'home' ? 'page' : undefined} className={navLink}>
            {t('nav.home.kort')}
          </Link>

          {groups.map((g) => {
            const open = group === g.id
            return (
              <div key={g.id} className="relative flex h-full items-center"
                onMouseEnter={() => setGroup(g.id)}>
                <div className="flex h-full items-center gap-1">
                  <Link to={g.to} aria-current={g.active ? 'page' : undefined} className={navLink}>
                    {g.label}
                  </Link>
                  <button type="button" aria-expanded={open} aria-controls={`nav-${g.id}`}
                    aria-label={`${g.label} menu`}
                    onClick={() => setGroup(open ? null : g.id)}
                    className="grid size-6 place-items-center">
                    <ChevronIcon className={`size-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {open && (
                  <div id={`nav-${g.id}`}
                    className="nav-drop absolute left-0 top-full z-50 border border-line bg-paper p-1.5 text-ink shadow-[0_18px_45px_rgba(31,28,25,0.14)]">
                    <ul className="min-w-[13rem]">
                      {g.items.map((item) => (
                        <li key={item.to}>
                          <Link to={item.to} onClick={() => setGroup(null)}
                            aria-current={page === item.to ? 'page' : undefined}
                            className="block px-4 py-2.5 text-[13px] font-bold transition-colors hover:bg-surface aria-[current=page]:bg-surface">
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )
          })}

          <Link to="zakelijk" aria-current={page === 'zakelijk' ? 'page' : undefined} className={navLink}>
            {t('balk.zakelijk')}
          </Link>

          <button type="button" aria-expanded={searchOpen} onClick={toggleSearch}
            className={`${navLink} normal-case tracking-[0.16em]`}>
            {t('nav.zoeken')}
            <SearchIcon className="size-4 opacity-70" />
          </button>
        </nav>
      </div>

      {/* Search bar */}
      {searchOpen && (
        <div className="nav-drop absolute inset-x-0 top-full z-50 border-b border-line bg-paper px-4 py-4 text-ink shadow-[0_18px_45px_rgba(31,28,25,0.12)] lg:px-8">
          <div className="mx-auto w-full max-w-[110rem]">
            <SearchInline panel autoFocus onDone={() => setSearchOpen(false)} />
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {menuOpen && (
        <div className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-paper text-ink shadow-[0_18px_45px_rgba(31,28,25,0.12)] lg:hidden">
          <nav aria-label={t('nav.label')} className="px-4 pb-6 pt-2">
            {menuItems.map((item, i) => (
              <Link
                key={`${item.to}-${i}`}
                to={item.to}
                aria-current={page === item.to ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
                style={{ animationDelay: `${40 + i * 35}ms` }}
                className="menu-item block border-b border-line py-3 font-display text-[1.6rem] leading-tight transition-colors hover:text-accent aria-[current=page]:text-accent"
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-5 flex gap-2">
              {LANGS.map((l) => (
                <button key={l.code} type="button" aria-pressed={l.code === lang}
                  onClick={() => onLang(l.code)}
                  className={`border px-4 py-1.5 text-[13px] transition-colors ${l.code === lang ? 'border-ink bg-ink text-paper' : 'border-line text-ink-soft hover:bg-surface'}`}>
                  {l.label}
                </button>
              ))}
            </div>
          </nav>
        </div>
      )}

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
