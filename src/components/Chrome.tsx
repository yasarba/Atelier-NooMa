import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../lib/i18n'
import { useNav, type Page } from '../lib/route'
import type { Lang } from '../types'
import { Mark, Wordmark } from './Brand'
import { Link } from './Link'

type Item = { label: string; to: Page; anchor?: string }

function useSteps() {
  const { t } = useI18n()
  const { page } = useNav()
  const steps: Item[] = [
    { label: t('nav.ontdekken'), to: 'home' },
    { label: t('nav.kiezen'), to: 'kiezen' },
    { label: t('nav.kopen'), to: 'kopen' },
  ]
  const current = page === 'home' ? 0 : page === 'kiezen' ? 1 : ['zakelijk', 'huren', 'service'].includes(page) ? -1 : 2
  return { steps, current }
}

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

export function Header({ cartCount, lang, onLang, onBasket }: {
  cartCount: number
  lang: Lang
  onLang: (lang: Lang) => void
  onBasket: () => void
}) {
  const { t } = useI18n()
  const { steps, current } = useSteps()
  const [menu, setMenu] = useState(false)

  return (
    <header className="bg-paper">
      <div className="flex h-16 items-center gap-3 px-4 lg:gap-6 lg:px-8">
        <Link to="home" aria-label={t('nav.home')} className="flex shrink-0 items-center gap-3 text-ink">
          <Mark className="h-8 lg:h-9" />
          <Wordmark className="h-8 max-md:hidden lg:h-9" />
        </Link>
        <nav aria-label={t('nav.label')} className="mx-auto max-sm:hidden">
          <ol className="flex items-center gap-0.5 text-[14px] sm:gap-4 sm:text-[15px]">
            {steps.map((step, i) => (
              <li key={step.label}>
                <Link to={step.to} anchor={step.anchor} aria-current={i === current ? 'step' : undefined}
                  className="block px-1.5 py-1.5 text-ink-soft transition-colors hover:text-ink aria-[current=step]:bg-surface aria-[current=step]:font-bold aria-[current=step]:text-ink sm:px-3">
                  {step.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <div className="flex shrink-0 items-center gap-3 text-[14px] max-sm:ml-auto sm:gap-6 sm:text-[15px]">
          <Link to="huren" className="link max-lg:hidden">
            {t('nav.huren')}
          </Link>
          <Link to="bestellingen" className="link max-lg:hidden">
            {t('nav.bestellingen')}
          </Link>
          <Link to="home" anchor="over-ons" className="link max-lg:hidden">
            {t('nav.overons')}
          </Link>
          <div className="max-sm:hidden">
            <Languages lang={lang} onLang={onLang} />
          </div>
          <button type="button" onClick={onBasket} className="py-2.5 font-bold">
            {t('nav.mand')} <span className="tabular-nums">({cartCount})</span>
          </button>
          <button type="button" aria-haspopup="dialog" onClick={() => setMenu(true)} className="-mr-1.5 px-1.5 py-2.5 font-bold lg:hidden">
            {t('nav.menu')}
          </button>
        </div>
      </div>
      <Menu open={menu} onClose={() => setMenu(false)} lang={lang} onLang={onLang} />
    </header>
  )
}

// below lg the links dont fit, on a phone the steps and nl/en dont either
function Menu({ open, onClose, lang, onLang }: {
  open: boolean
  onClose: () => void
  lang: Lang
  onLang: (lang: Lang) => void
}) {
  const { t } = useI18n()
  const { page } = useNav()
  const { steps, current } = useSteps()
  const ref = useRef<HTMLDialogElement>(null)
  const links: Item[] = [
    { label: t('nav.huren'), to: 'huren' },
    { label: t('serv.titel'), to: 'service' },
    { label: t('nav.bestellingen'), to: 'bestellingen' },
    { label: t('nav.overons'), to: 'home', anchor: 'over-ons' },
    { label: t('balk.zakelijk'), to: 'zakelijk' },
  ]
  // close it right away, otherwise the page transition takes a picture of the open menu
  const close = () => ref.current?.close()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // the back button can change the page while its open
  useEffect(() => {
    ref.current?.close()
  }, [page])

  // the dialog is hidden from lg up, left open it would block the whole page
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 64rem)')
    const onWide = () => wide.matches && ref.current?.close()
    wide.addEventListener('change', onWide)
    return () => wide.removeEventListener('change', onWide)
  }, [])

  return (
    <dialog ref={ref} onClose={onClose} aria-label={t('nav.menu')}
      className="view-in m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-paper p-0 text-ink lg:hidden">
      <div className="flex h-16 items-center gap-3 px-4">
        <Link to="home" onClick={close} aria-label={t('nav.home')} className="flex shrink-0 items-center gap-3 text-ink">
          <Mark className="h-8" />
          <Wordmark className="h-8 max-md:hidden" />
        </Link>
        <button type="button" onClick={close} autoFocus className="-mr-1.5 ml-auto px-1.5 py-2.5 text-[14px] font-bold sm:text-[15px]">
          {t('nav.sluiten')}
        </button>
      </div>
      <nav aria-label={t('nav.label')} className="px-4 pb-12 pt-6">
        <ol className="grid justify-items-start gap-1">
          {steps.map((step, i) => (
            <li key={step.label}>
              <Link to={step.to} onClick={close} aria-current={i === current ? 'step' : undefined}
                className="heading block px-3 pb-2.5 pt-3 text-[3.2rem] aria-[current=step]:bg-surface">
                {step.label}
              </Link>
            </li>
          ))}
        </ol>
        <ul className="mt-8 grid justify-items-start gap-1 text-[1.15rem]">
          {links.map((item) => (
            <li key={item.label}>
              <Link to={item.to} anchor={item.anchor} onClick={close} aria-current={page === item.to && !item.anchor ? 'page' : undefined}
                className="block px-3 py-2.5 aria-[current=page]:bg-surface aria-[current=page]:font-bold">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 px-1.5 text-[15px]">
          <Languages lang={lang} onLang={onLang} />
        </div>
      </nav>
    </dialog>
  )
}

export function TopBar() {
  const { t } = useI18n()
  const business = useNav().page === 'zakelijk'
  const here = (label: string) => <span aria-current="page" className="font-bold">{label}</span>
  return (
    <div className="on-dark bg-ink text-[12.5px] text-paper sm:text-[13px]">
      <div className="grid h-9 grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 lg:px-8">
        <span />
        <p className="truncate text-center">
          <span className="sm:hidden">{t('balk.kort')}</span>
          <span className="max-sm:hidden">{t('balk.belofte')}</span>
        </p>
        <p className="flex justify-end gap-2 max-md:hidden">
          {business
            ? <Link to="home" className="underline-offset-4 hover:underline">{t('balk.particulier')}</Link>
            : here(t('balk.particulier'))}
          <span aria-hidden="true">/</span>
          {business
            ? here(t('balk.zakelijk'))
            : <Link to="zakelijk" className="underline-offset-4 hover:underline">{t('balk.zakelijk')}</Link>}
        </p>
      </div>
    </div>
  )
}
