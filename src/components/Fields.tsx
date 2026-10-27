import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'

type Labelled = { label: string; hint?: string }

// min-h keeps an empty date input from collapsing on ios
const BOX = 'mt-1.5 block min-h-12 w-full bg-surface px-4 py-3 text-[16px] text-ink placeholder:text-ink-soft focus:outline-2 focus:outline-offset-0 focus:outline-accent'

function Label({ id, label, hint }: Labelled & { id: string }) {
  return (
    <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-[14px]">
      <span className="font-bold">{label}</span>
      {hint && <span className="text-ink-soft">{hint}</span>}
    </label>
  )
}

export function Field({ label, hint, className = '', ...input }: Labelled & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <div className={className}>
      <Label id={id} label={label} hint={hint} />
      <input id={id} {...input} className={BOX} />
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

// a radio that looks like a block, the chosen one gets the chosen tint
export function Option({ name, checked, onSelect, children }: { name: string; checked: boolean; onSelect: () => void; children: ReactNode }) {
  return (
    <label className="block cursor-pointer">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span className="block h-full bg-surface px-4 py-3 text-[15px] leading-snug peer-checked:bg-chosen peer-checked:font-bold peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
        {children}
      </span>
    </label>
  )
}
