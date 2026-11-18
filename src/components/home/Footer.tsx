import { useState, type ReactNode } from 'react'
import { PRODUCT_NAME } from '../../data/sofa'
import { useI18n } from '../../lib/i18n'
import type { GoOptions, Page } from '../../lib/route'
import { Link, Placeholder } from '../Link'

type Item = { label: string; to?: Page } & GoOptions

export function Footer() {
  const { t, pick } = useI18n()
  const [signedUp, setSignedUp] = useState(false)

  const columns: { title: string; items: Item[] }[] = [
    {
      title: t('nav.discover'),
      items: [
        { label: pick(PRODUCT_NAME), to: 'configurator' },
        { label: t('footer.layouts'), to: 'shop' },
        { label: t('nav.model'), to: 'model' },
        { label: t('nav.business'), to: 'business' },
        { label: t('nav.parts'), to: 'parts' },
        { label: t('footer.fabrics'), to: 'home', anchor: 'fabrics' },
        { label: t('nav.aboutUs'), to: 'story' },
      ],
    },
    {
      title: t('footer.service'),
      items: [
        { label: t('footer.delivery'), to: 'support', anchor: 'delivery' },
        { label: t('trust.warranty'), to: 'support', anchor: 'warranty' },
        { label: t('support.care.short'), to: 'support', anchor: 'care' },
        { label: t('trust.faq'), to: 'support', anchor: 'questions' },
        { label: t('order.list'), to: 'orders' },
        { label: t('footer.contact'), to: 'contact' },
      ],
    },
    {
      title: t('nav.business'),
      // one link (all 4 opened the same page)
      items: [{ label: t('business.send'), to: 'business' }],
    },
  ]

  const link = ({ label, to, anchor }: Item, className: string): ReactNode =>
    to ? (
      <Link to={to} anchor={anchor} className={className}>
        {label}
      </Link>
    ) : (
      <Placeholder className={className}>{label}</Placeholder>
    )

  return (
    <footer className="on-dark bg-ink text-paper print:hidden">
      {/* 2 columns on a phone (stacked it was 1.5 screens) */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-12 px-6 pb-12 pt-16 sm:grid-cols-3 sm:gap-12 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] lg:gap-10 lg:px-10 lg:pt-20">
        <form
          className="col-span-2 max-w-[26rem] sm:col-span-3 lg:col-span-1"
          onSubmit={(event) => {
            event.preventDefault()
            setSignedUp(true)
          }}
        >
          <h2 className="heading text-[2.3rem] text-paper">{t('footer.news')}</h2>
          <p className="mt-2 text-[15px] text-paper/80">{t('footer.news.text')}</p>
          {signedUp ? (
            <p role="status" className="mt-6 bg-paper/10 px-4 py-3">
              {t('footer.thanks')}
            </p>
          ) : (
            <div className="mt-6 flex items-center gap-3 bg-paper/10 pl-4 pr-3 transition-colors focus-within:bg-paper/15">
              <label className="min-w-0 flex-1">
                <span className="sr-only">{t('footer.email')}</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder={t('footer.email')}
                  className="w-full bg-transparent py-3 text-paper outline-none placeholder:text-paper/65"
                />
              </label>
              <button type="submit" className="shrink-0 py-3 font-bold">
                {t('footer.signUp')} <span aria-hidden="true">→</span>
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

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 pb-8 pt-7 text-[13px] text-paper/75 lg:px-10">
        <span>© 2026 Atelier NooMaa, by QIQOO</span>
        <span>{t('footer.vat')}</span>
        <span className="flex gap-5 sm:ml-auto">
          {link({ label: t('footer.privacy'), to: 'support', anchor: 'privacy' }, 'underline-offset-4 hover:underline')}
          {link({ label: t('footer.terms'), to: 'support', anchor: 'terms' }, 'underline-offset-4 hover:underline')}
          {link({ label: t('footer.cookies') }, 'underline-offset-4 hover:underline')}
        </span>
      </div>
    </footer>
  )
}
