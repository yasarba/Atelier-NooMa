import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { PRODUCT_NAME } from '../data/sofa'
import { useI18n } from '../lib/i18n'
import { prefersReducedMotion } from '../lib/motion'
import { usePage } from '../lib/route'
import type { Config } from '../types'
import { SofaPic, useLineDescription } from './Basket'
import { CrossIcon, ShareIcon, TickIcon } from './Icon'

export function ShareButton({ config }: { config: Config }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={t('price.share')}
        title={t('price.share')}
        className="-my-2.5 grid size-11 shrink-0 place-items-center transition-colors hover:text-accent"
      >
        <ShareIcon />
      </button>
      <ShareDialog open={open} config={config} onClose={() => setOpen(false)} />
    </>
  )
}

// the share options come in one after another
const ITEM_DELAY_MS = { first: 140, step: 50 }

const row =
  'flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[17px] font-bold transition-colors hover:bg-chosen'

// instagram has no share link
function ShareDialog({ open, config, onClose }: { open: boolean; config: Config; onClose: () => void }) {
  const { t, pick } = useI18n()
  const page = usePage()
  const description = useLineDescription()(config)
  const ref = useRef<HTMLDialogElement>(null)
  const firstRef = useRef<HTMLAnchorElement>(null)
  const [folding, setFolding] = useState(false)
  const [copied, setCopied] = useState(false)
  // the url is only right once the design is in it, so its read on open
  const [url, setUrl] = useState('')
  const text = t('share.text', { sofa: pick(PRODUCT_NAME) })
  const apps = typeof navigator.share === 'function'
  const enc = encodeURIComponent

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      setUrl(window.location.href)
      setCopied(false)
      dialog.showModal()
      firstRef.current?.focus()
    }
    // oxlint-disable-next-line react/set-state-in-effect -- the fold follows the dialog element, react cant see it open
    if (open) setFolding(false)
    if (!open && dialog.open) {
      if (prefersReducedMotion()) dialog.close()
      else setFolding(true)
    }
  }, [open])

  useLayoutEffect(() => {
    ref.current?.close()
  }, [page])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      window.prompt(t('share.copy'), url)
    }
  }

  const share = async () => {
    try {
      await navigator.share({ title: text, text, url })
      onClose()
    } catch {
      // share sheet closed without picking
    }
  }

  const links = [
    { label: 'WhatsApp', href: `https://wa.me/?text=${enc(`${text}\n${url}`)}`, away: true },
    {
      label: t('share.mail'),
      href: `mailto:?subject=${enc(text)}&body=${enc(`${description.line}\n${url}`)}`,
      away: false,
    },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, away: true },
  ]
  const delay = (i: number) => ({ animationDelay: `${ITEM_DELAY_MS.first + i * ITEM_DELAY_MS.step}ms` })

  return (
    <dialog
      ref={ref}
      aria-labelledby="share-title"
      onClose={() => {
        setFolding(false)
        onClose()
      }}
      onCancel={(ev) => {
        ev.preventDefault()
        onClose()
      }}
      onClick={(ev) => ev.target === ref.current && onClose()}
      onAnimationEnd={(ev) => ev.target === ref.current && ev.animationName === 'fold' && ref.current.close()}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[min(30rem,calc(100vw-2rem))] bg-paper p-0 text-ink backdrop:bg-ink/55 ${folding ? 'fold' : 'unfold'}`}
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id="share-title" className="heading text-[2.4rem] leading-none">
            {t('price.share')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('nav.close')}
            className="-mr-2.5 -mt-2 grid size-11 shrink-0 place-items-center transition-colors hover:bg-surface"
          >
            <CrossIcon />
          </button>
        </div>

        <div className="mt-5 flex items-center gap-4 text-[14px] tabular-nums">
          <span className="block aspect-[5/2] w-28 shrink-0">
            <SofaPic config={config} />
          </span>
          <p>
            <span className="block font-bold">{description.line}</span>
            <span className="text-ink-soft">{description.size}</span>
          </p>
        </div>

        <ul className="mt-6 grid gap-1.5">
          {links.map((link, i) => (
            <li key={link.label} className="menu-item" style={delay(i)}>
              <a
                ref={i === 0 ? firstRef : undefined}
                href={link.href}
                onClick={onClose}
                {...(link.away ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className={`${row} bg-surface`}
              >
                {link.label}
                <span aria-hidden="true">→</span>
              </a>
            </li>
          ))}
          {apps && (
            <li className="menu-item" style={delay(links.length)}>
              <button type="button" onClick={share} className={`${row} bg-surface`}>
                {t('share.apps')}
                <span aria-hidden="true">→</span>
              </button>
            </li>
          )}
          <li className="menu-item" style={delay(links.length + 1)}>
            <button type="button" onClick={copy} className={`${row} ${copied ? 'bg-chosen' : 'bg-surface'}`}>
              <span aria-live="polite">{copied ? t('price.copied') : t('share.copy')}</span>
              {copied && <TickIcon />}
            </button>
          </li>
        </ul>
      </div>
    </dialog>
  )
}
