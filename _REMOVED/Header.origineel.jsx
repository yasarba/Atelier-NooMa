import { useEffect, useState } from 'react'
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Logo from './Logo.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { EASE } from '../lib/motion.js'
import { HeartIcon } from './Heart.tsx'
import {
  IconBag,
  IconUser,
  IconSearch,
  IconMenu,
  IconClose,
  IconChevron,
  IconGlobe,
} from './Icons.jsx'

const NAV_GROUPS = [
  {
    id: 'shop',
    key: 'nav.shop',
    items: [
      { to: '/shop', key: 'nav.sofas' },
      { to: '/customizer', key: 'nav.customize' },
      { to: '/accessories', key: 'nav.accessories' },
    ],
  },
  {
    id: 'about',
    key: 'nav.about',
    items: [
      { to: '/about', key: 'nav.about' },
      { to: '/faq', key: 'nav.faq' },
    ],
  },
]

const NAV_LINKS = [
  { to: '/', key: 'nav.home', end: true },
  ...NAV_GROUPS.flatMap((group) => group.items),
  { to: '/zakelijk', key: 'nav.zakelijk' },
]

export default function Header() {
  const { count, open, close: closeBag } = useCart()
  const {
    count: favoritesCount,
    open: openFavorites,
    close: closeFavorites,
  } = useFavorites()
  const { lang, setLang, t, langs } = useLanguage()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [langOpen, setLangOpen] = useState(false)
  const [navMenu, setNavMenu] = useState(null)
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [authEmail, setAuthEmail] = useState('')
  const [authStatus, setAuthStatus] = useState('')

  const { user, signIn, signOut } = useAuth()

  const handleSignIn = async (e) => {
    e.preventDefault()
    if (!authEmail) return
    setAuthStatus('sending')
    try {
      const res = await signIn(authEmail)
      if (res?.mock) {
        setAccountOpen(false)
        setAuthEmail('')
        setAuthStatus('')
      } else {
        setAuthStatus('sent')
      }
    } catch {
      setAuthStatus('error')
    }
  }

  const handleSignOut = async () => {
    await signOut()
    setAccountOpen(false)
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const q = searchQuery.trim()
    // The accessories page keeps its own search; everything else searches the
    // sofa shop.
    const target = pathname.startsWith('/accessories') ? '/accessories' : '/shop'
    navigate(q ? `${target}?q=${encodeURIComponent(q)}` : target)
    setSearchOpen(false)
    setSearchQuery('')
  }

  const isHome = pathname === '/'
  const transparent = isHome && !scrolled && !hovered

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setNavMenu(null)
  }, [pathname])

  const current = langs.find((l) => l.code === lang) || langs[0]

  const closeAll = () => {
    setMenuOpen(false)
    setSearchOpen(false)
    setNavMenu(null)
  }

  return (
    <header
      className={`site-header ${transparent ? 'is-transparent' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Slim upper bar */}
      <div className="topbar">
        <div className="container topbar__inner">
          <div className="topbar__left">
            <button
              className="icon-btn topbar__menu"
              aria-label={menuOpen ? t('header.closeMenu') : t('header.openMenu')}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <IconClose /> : <IconMenu />}
            </button>

            <div className="lang">
              <button
                className="region-select"
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                aria-label={t('header.language')}
                onClick={() => setLangOpen((v) => !v)}
              >
                <IconGlobe />
                <span>{current.label}</span>
                <IconChevron size={14} />
              </button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    key="lang-backdrop"
                    className="lang__backdrop"
                    onClick={() => setLangOpen(false)}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  />
                )}
              </AnimatePresence>

              <AnimatePresence>
                {langOpen && (
                  <motion.ul
                    key="lang-menu"
                    className="lang__menu"
                    role="listbox"
                    aria-label={t('header.language')}
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.22, ease: EASE }}
                  >
                    {langs.map((l) => (
                      <li key={l.code}>
                        <button
                          className={`lang__option ${l.code === lang ? 'is-active' : ''}`}
                          role="option"
                          aria-selected={l.code === lang}
                          onClick={() => {
                            setLang(l.code)
                            setLangOpen(false)
                          }}
                        >
                          <span className="lang__code">{l.short}</span>
                          <span>{l.label}</span>
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            <Link className="topbar__contact" to="/contact">
              {t('header.contact')}
            </Link>
          </div>

          <div className="topbar__center">
            <Logo variant={transparent ? 'light' : 'dark'} />
          </div>

          <div className="topbar__right">
            <div className="account">
              <button
                className="icon-btn topbar__account"
                aria-label={t('auth.account')}
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen((v) => !v)}
              >
                <IconUser />
              </button>

              <AnimatePresence>
                {accountOpen && (
                  <>
                    <motion.div
                      key="account-backdrop"
                      className="account__backdrop"
                      onClick={() => setAccountOpen(false)}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    />
                    <motion.div
                      key="account-menu"
                      className="account__menu"
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.97 }}
                      transition={{ duration: 0.22, ease: EASE }}
                    >
                      {user ? (
                        <div className="account__session">
                          <p className="account__signed-in">{t('auth.signedInAs')}</p>
                          <p className="account__email">{user.email}</p>
                          <Link className="account__link" to="/orders" onClick={() => setAccountOpen(false)}>
                            {t('orders.title')}
                          </Link>
                          <button className="btn btn--outline btn--sm" onClick={handleSignOut}>
                            {t('auth.signOut')}
                          </button>
                        </div>
                      ) : (
                        <div className="account__guest">
                          <form className="account__form" onSubmit={handleSignIn}>
                            {authStatus === 'sent' ? (
                              <p className="account__status">{t('auth.checkEmail')}</p>
                            ) : (
                              <>
                                <p className="account__hint">{t('auth.signInHint')}</p>
                                <input
                                  className="account__input"
                                  type="email"
                                  required
                                  value={authEmail}
                                  onChange={(e) => setAuthEmail(e.target.value)}
                                  placeholder={t('auth.emailPlaceholder')}
                                />
                                {authStatus === 'error' && (
                                  <p className="account__status account__status--error">
                                    {t('auth.error')}
                                  </p>
                                )}
                                <button
                                  type="submit"
                                  className="btn btn--primary btn--sm"
                                  disabled={authStatus === 'sending'}
                                >
                                  {authStatus === 'sending' ? '…' : t('auth.signIn')}
                                </button>
                              </>
                            )}
                          </form>
                          <Link className="account__link" to="/orders" onClick={() => setAccountOpen(false)}>
                            {t('orders.title')}
                          </Link>
                        </div>
                      )}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <button
              className="icon-btn topbar__favorites"
              aria-label={t('header.openFavorites')}
              onClick={() => {
                closeBag()
                openFavorites()
              }}
            >
              <HeartIcon filled={favoritesCount > 0} size={18} />
              {favoritesCount > 0 && (
                <motion.span
                  key={favoritesCount}
                  className="topbar__badge topbar__badge--fav"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                >
                  {favoritesCount}
                </motion.span>
              )}
            </button>

            <button
              className="icon-btn topbar__bag"
              aria-label={t('header.openBag')}
              onClick={() => {
                closeFavorites()
                open()
              }}
            >
              <IconBag />
              {count > 0 && (
                <motion.span
                  key={count}
                  className="topbar__badge"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                >
                  {count}
                </motion.span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className="navbar">
        <div className="container navbar__inner">
          <nav className="navbar__nav" aria-label={t('header.navPrimary')}>
            <NavLink
              to="/"
              end
              className={({ isActive }) => 'nav-link' + (isActive ? ' is-active' : '')}
              onClick={closeAll}
            >
              {t('nav.home')}
            </NavLink>

            {NAV_GROUPS.map((group) => {
              const active = group.items.some((item) => pathname === item.to)
              const open = navMenu === group.id
              return (
                <div className="nav-group" key={group.id}>
                  <button
                    type="button"
                    className={`nav-link nav-group__button ${active ? 'is-active' : ''}`}
                    aria-haspopup="true"
                    aria-expanded={open}
                    onClick={() => setNavMenu(open ? null : group.id)}
                  >
                    {t(group.key)}
                    <IconChevron size={14} />
                  </button>

                  <AnimatePresence>
                    {open && (
                      <>
                        <motion.div
                          key={`${group.id}-backdrop`}
                          className="nav-group__backdrop"
                          onClick={() => setNavMenu(null)}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.18 }}
                        />
                        <motion.div
                          key={`${group.id}-menu`}
                          className="nav-group__menu"
                          initial={{ opacity: 0, y: -8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -8, scale: 0.97 }}
                          transition={{ duration: 0.22, ease: EASE }}
                        >
                          {group.items.map((item) => (
                            <NavLink
                              key={item.to}
                              to={item.to}
                              className={({ isActive }) =>
                                'nav-group__item' + (isActive ? ' is-active' : '')
                              }
                              onClick={() => setNavMenu(null)}
                            >
                              {t(item.key)}
                            </NavLink>
                          ))}
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}

            <NavLink
              to="/zakelijk"
              className={({ isActive }) => 'nav-link' + (isActive ? ' is-active' : '')}
              onClick={closeAll}
            >
              {t('nav.zakelijk')}
            </NavLink>

            <button
              className="nav-link nav-link--search"
              aria-label={t('header.search')}
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((v) => !v)}
            >
              {t('header.search')}
              <IconSearch size={18} />
            </button>
          </nav>
        </div>
      </div>

      {/* Search bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            key="searchbar"
            className="searchbar"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: EASE }}
            style={{ overflow: 'hidden' }}
          >
            <form className="container searchbar__inner" onSubmit={handleSearchSubmit}>
              <button type="submit" className="searchbar__submit" aria-label={t('header.search')}>
                <IconSearch size={20} />
              </button>
              <input
                className="searchbar__input"
                type="search"
                placeholder={t('header.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <button
                type="button"
                className="icon-btn"
                aria-label={t('header.closeSearch')}
                onClick={() => setSearchOpen(false)}
              >
                <IconClose />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            className="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.34, ease: EASE }}
            style={{ overflow: 'hidden' }}
          >
            <nav className="container mobile-menu__nav" aria-label={t('header.navMobile')}>
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    'mobile-menu__link' + (isActive ? ' is-active' : '')
                  }
                  onClick={closeAll}
                >
                  {t(item.key)}
                </NavLink>
              ))}
              <Link
                className="mobile-menu__link"
                to="/contact"
                onClick={closeAll}
              >
                {t('header.contact')}
              </Link>
              <div className="mobile-menu__lang">
                {langs.map((l) => (
                  <button
                    key={l.code}
                    className={`mobile-menu__lang-btn ${l.code === lang ? 'is-active' : ''}`}
                    onClick={() => setLang(l.code)}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
