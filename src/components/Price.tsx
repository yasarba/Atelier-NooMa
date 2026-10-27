import { useEffect, useRef, useState } from 'react'
import { COLORS, MATERIALS, byId } from '../data/sofa'
import { DEFAULT_INTERIOR, configCode } from '../lib/config'
import { dimensions } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import { totalPrice } from '../lib/pricing'
import { readSavedDesigns, saveDesign } from '../lib/savedDesigns'
import type { Config } from '../types'
import { SofaCutout } from './Render'
import { Thumb } from './SofaFront'

export function useTweened(target: number, ms = 450) {
  const [value, setValue] = useState(target)
  const current = useRef(target)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.current = target
      setValue(target)
      return
    }
    const from = current.current
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / ms)
      current.current = from + (target - from) * (1 - (1 - p) ** 3)
      setValue(current.current)
      if (p < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, ms])

  return Math.round(value)
}

function PriceChange({ value, className = '' }: { value: number; className?: string }) {
  const { signed } = useI18n()
  const previous = useRef(value)
  const [change, setChange] = useState<{ id: number; diff: number } | null>(null)

  useEffect(() => {
    const diff = value - previous.current
    previous.current = value
    if (diff !== 0) setChange((c) => ({ id: (c?.id ?? 0) + 1, diff }))
  }, [value])

  if (!change) return null
  return (
    <span key={change.id} aria-hidden="true"
      className={`delta pointer-events-none absolute whitespace-nowrap text-[14px] font-bold tabular-nums text-copper ${className}`}>
      {signed(change.diff)}
    </span>
  )
}

function OrderButton({ config, onAdd }: { config: Config; onAdd: () => void }) {
  const { t, money } = useI18n()
  const total = totalPrice(config)
  const shown = useTweened(total)
  return (
    <div className="relative">
      <PriceChange value={total} className="-top-6 right-1" />
      <button type="button" onClick={onAdd} className="order">
        <span className="flex items-center gap-3">
          {t('prijs.mand')}
          <span className="arrow" aria-hidden="true">→</span>
        </span>
        <span className="order-price">{money(shown)}</span>
      </button>
    </div>
  )
}

function useSummary(config: Config) {
  const { pick } = useI18n()
  const d = dimensions(config)
  return {
    line: `${configCode(config)} · ${pick(byId(MATERIALS, config.material).label)} · ${pick(byId(COLORS, config.color).label).toLowerCase()}`,
    size: `${d.width} × ${d.depth} × ${d.height} cm`,
  }
}

function ShareButton() {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.prompt(t('prijs.deel'), window.location.href)
    }
  }

  return (
    <button type="button" onClick={share} className="link shrink-0">
      <span aria-live="polite">{copied ? t('prijs.gekopieerd') : t('prijs.deel')}</span>
    </button>
  )
}

function SaveDesignButton({ config }: { config: Config }) {
  const { lang } = useI18n()
  const signature = JSON.stringify(config)
  const [savedSignature, setSavedSignature] = useState('')

  useEffect(() => {
    const alreadySaved = readSavedDesigns().some((design) => JSON.stringify(design.config) === signature)
    setSavedSignature(alreadySaved ? signature : '')
  }, [signature])

  const save = () => {
    saveDesign(config)
    setSavedSignature(signature)
  }

  return (
    <button type="button" onClick={save} aria-pressed={savedSignature === signature} className="link shrink-0 text-sm">
      {savedSignature === signature
        ? (lang === 'en' ? 'Design saved' : 'Ontwerp bewaard')
        : (lang === 'en' ? 'Save design' : 'Bewaar ontwerp')}
    </button>
  )
}

export function Summary({ config, onAdd }: { config: Config; onAdd: () => void }) {
  const { t } = useI18n()
  const s = useSummary(config)
  return (
    <section aria-label={t('prijs.jouwbank')}
      className="border-t border-line bg-paper px-6 pb-6 pt-4 lg:sticky lg:bottom-0 lg:z-10 lg:px-10">
      <div className="mb-3 flex items-baseline justify-between gap-4 text-[14px]">
        <p className="min-w-0 tabular-nums">
          <span className="font-bold">{t('prijs.jouwbank')}</span>
          <span className="text-ink-soft"> · {s.line}</span>
          <span className="block text-ink-soft">{s.size}</span>
        </p>
        <div className="flex shrink-0 items-center gap-3">
          <SaveDesignButton config={config} />
          <ShareButton />
        </div>
      </div>
      <OrderButton config={config} onAdd={onAdd} />
      <p className="mt-2.5 text-[13px] text-ink-soft">{t('prijs.btw')} · {t('feit.levering.kort')}</p>
    </section>
  )
}

export function MobileBar({ config, onAdd }: { config: Config; onAdd: () => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper p-3 lg:hidden">
      <OrderButton config={config} onAdd={onAdd} />
    </div>
  )
}

// only step 1 of checkout for now, the rest is planned for december
export function CartDialog({ open, onClose, config }: { open: boolean; onClose: () => void; config: Config }) {
  const { t, money } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const [tried, setTried] = useState(false)
  const s = useSummary(config)
  const steps = [t('mand.stap.mand'), t('mand.stap.gegevens'), t('mand.stap.betalen'), t('mand.stap.bevestiging')]

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      setTried(false)
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="cart-title"
      className="m-auto w-[min(36rem,calc(100vw-2rem))] bg-paper p-0 text-ink backdrop:bg-ink/55">
      <div className="p-6 sm:p-9">
        <ol aria-label={t('mand.stappen')} className="grid grid-cols-4 gap-1.5 text-[12.5px]">
          {steps.map((step, i) => (
            <li key={step} aria-current={i === 0 ? 'step' : undefined}
              className={`border-t-2 pt-2 ${i === 0 ? 'border-accent font-bold text-ink' : 'border-line text-ink-soft'}`}>
              {step}
            </li>
          ))}
        </ol>
        <h2 id="cart-title" className="heading mt-8 text-[2.6rem]">{t('mand.titel')}</h2>
        <div className="mt-6 flex items-center gap-5 border-y border-line py-4">
          <span className="block aspect-[5/2] w-36 shrink-0">
            <SofaCutout interior={DEFAULT_INTERIOR} config={config} aspect={5 / 2} fallback={<Thumb config={config} />} />
          </span>
          <div className="min-w-0 text-[15px] tabular-nums">
            <p className="font-bold">{s.line}</p>
            <p className="text-ink-soft">{s.size}</p>
          </div>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <span className="text-ink-soft">
            {t('prijs.totaal')} <span className="text-[13px]">{t('prijs.btw')}</span>
          </span>
          <span className="text-[1.6rem] font-extrabold tabular-nums">{money(totalPrice(config))}</span>
        </div>
        {tried && (
          <p role="status" className="mt-5 border-l-2 border-copper pl-3 text-[15px]">{t('mand.prototype')}</p>
        )}
        <button type="button" onClick={() => setTried(true)} className="order mt-6">
          <span>{t('mand.afrekenen')}</span>
          <span className="arrow" aria-hidden="true">→</span>
        </button>
        <button type="button" onClick={onClose} className="link mt-4 block text-[15px]">
          {t('mand.verder')}
        </button>
      </div>
    </dialog>
  )
}
