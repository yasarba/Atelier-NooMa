import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import BagDrawer from './BagDrawer.jsx'
import FavoritesDrawer from './FavoritesDrawer.jsx'
import { EASE } from '../lib/motion.js'

export default function Layout({ children }) {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Header />
      <main className={pathname === '/' ? '' : 'main--padded'}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.38, ease: EASE }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
      {pathname !== '/' && pathname !== '/rent' && pathname !== '/zakelijk' && <Footer />}
      <BagDrawer />
      <FavoritesDrawer />
    </>
  )
}
