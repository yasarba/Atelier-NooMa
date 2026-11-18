import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { ChevronIcon } from './Icon'

type Labelled = { label: string; hint?: string }

// min-h or an empty date input collapses on ios
const FIELD =
  'block min-h-12 w-full py-3 text-[16px] text-ink placeholder:text-ink-soft focus:outline-2 focus:outline-offset-0 focus:outline-accent'
const BOX = `mt-1.5 bg-surface px-4 ${FIELD}`

function Label({ id, label, hint }: Labelled & { id: string }) {
  return (
    <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-[14px]">
      <span className="font-bold">{label}</span>
      {hint && <span className="text-ink-soft">{hint}</span>}
    </label>
  )
}

export function Field({
  label,
  hint,
  error,
  className = '',
  ...input
}: Labelled & InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className={className}>
      <Label id={id} label={label} hint={hint} />
      <input
        id={id}
        {...input}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={BOX}
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-[13px] leading-snug text-accent">
          {error}
        </p>
      )}
    </div>
  )
}

export function Area({ label, hint, className = '', ...area }: Labelled & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <div className={className}>
      <Label id={id} label={label} hint={hint} />
      <textarea id={id} {...area} className={`${BOX} resize-y`} />
    </div>
  )
}

export function Select({
  label,
  hint,
  className = '',
  children,
  ...select
}: Labelled & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <div className={className}>
      <Label id={id} label={label} hint={hint} />
      <span className="relative mt-1.5 block">
        <select id={id} {...select} className={`select ${FIELD} pl-4 pr-12`}>
          {children}
        </select>
        <ChevronIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
      </span>
    </div>
  )
}

export function Option({
  name,
  checked,
  onSelect,
  children,
}: {
  name: string
  checked: boolean
  onSelect: () => void
  children: ReactNode
}) {
  return (
    <label className="block cursor-pointer">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span className="block h-full bg-surface px-4 py-3 text-[15px] leading-snug peer-checked:bg-chosen peer-checked:font-bold peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
        {children}
      </span>
    </label>
  )
}
