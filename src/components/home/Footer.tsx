import { useState, type ReactNode } from 'react'
import { PRODUCT_NAME } from '../../data/sofa'
import { useI18n } from '../../lib/i18n'
import type { GoOptions, Page } from '../../lib/route'
import { WordmarkVector } from '../Brand'
import { Link, Placeholder } from '../Link'

type Item = { label: string; to?: Page } & GoOptions

export function Footer() {
  const { t, pick } = useI18n()
  const [signedUp, setSignedUp] = useState(false)

  const columns: { title: string; items: Item[] }[] = [
    {
      title: t('nav.ontdekken'),
      items: [
        { label: pick(PRODUCT_NAME), to: 'kiezen' },
      title: t('voet.shop'),
      items: [
        { label: pick(PRODUCT_NAME), to: 'kiezen' },
        { label: t('nav.kopen'), to: 'kopen' },
        { label: t('nav.huren'), to: 'huren' },
        { label: t('voet.opstellingen'), to: 'kopen' },
        { label: t('voet.stoffen'), to: 'home', anchor: 'stoffen' },
        { label: t('nav.overons'), to: 'verhaal' },
      ],
      ],
    },
    {
      title: t('voet.service'),
      items: [
    {
      title: t('voet.service'),
      items: [
        { label: t('voet.levering'), to: 'service', anchor: 'levering' },
        { label: t('vertrouwen.garantie'), to: 'service', anchor: 'garantie' },
        { label: t('serv.onderhoud.kort'), to: 'service', anchor: 'onderhoud' },
        { label: t('vertrouwen.faq'), to: 'service', anchor: 'vragen' },
        { label: t('best.lijst'), to: 'bestellingen' },
        { label: t('voet.contact'), to: 'service', anchor: 'contact' },
        { label: t('nav.onderhoud'), to: 'onderhoud' },
        { label: t('nav.support'), to: 'support' },
      ],
    },
      ],
    },
    {
      title: t('balk.zakelijk'),
      // one link (all 4 opened the same page)
      items: [{ label: t('zak.versturen'), to: 'zakelijk' }],
    },
  ]

  const link = ({ label, to, anchor }: Item, className: string): ReactNode =>
    to ? <Link to={to} anchor={anchor} className={className}>{label}</Link> : <Placeholder className={className}>{label}</Placeholder>

  return (
    <footer className="on-dark bg-ink text-paper print:hidden">
      {/* 2 columns on a phone (stacked it was 1.5 screens) */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-12 px-6 pb-12 pt-16 sm:grid-cols-3 sm:gap-12 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] lg:gap-10 lg:px-10 lg:pt-20">
        <form className="col-span-2 max-w-[26rem] sm:col-span-3 lg:col-span-1"
          onSubmit={(e) => {
            e.preventDefault()
            setSignedUp(true)
          }}>
          <h2 className="heading text-[2.3rem] text-paper">{t('voet.nieuws')}</h2>
          <p className="mt-2 text-[15px] text-paper/80">{t('voet.nieuws.tekst')}</p>
          {signedUp ? (
            <p role="status" className="mt-6 bg-paper/10 px-4 py-3">{t('voet.dank')}</p>
          ) : (
            <div className="mt-6 flex items-center gap-3 bg-paper/10 pl-4 pr-3 transition-colors focus-within:bg-paper/15">
              <label className="min-w-0 flex-1">
                <span className="sr-only">{t('voet.email')}</span>
                <input type="email" required autoComplete="email" placeholder={t('voet.email')}
                  className="w-full bg-transparent py-3 text-paper outline-none placeholder:text-paper/65" />
              </label>
              <button type="submit" className="shrink-0 py-3 font-bold">
                {t('voet.aanmelden')} <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </form>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-[14px] font-bold text-paper/75">{column.title}</h2>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {column.items.map((item, i) => (
                <li key={i}>{link(item, 'underline-offset-4 hover:underline')}</li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="px-6 lg:px-10">
        <WordmarkVector className="w-full" label="Atelier NooMaa" />
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 pb-8 pt-7 text-[13px] text-paper/75 lg:px-10">
        <span>© 2026 Atelier NooMaa, by QIQOO</span>
        <span>{t('voet.btw')}</span>
        <span className="flex gap-5 sm:ml-auto">
          {link({ label: t('voet.privacy') }, 'underline-offset-4 hover:underline')}
          {link({ label: t('voet.voorwaarden') }, 'underline-offset-4 hover:underline')}
          {link({ label: t('voet.cookies') }, 'underline-offset-4 hover:underline')}
        </span>
      </div>
    </footer>
  )
}
