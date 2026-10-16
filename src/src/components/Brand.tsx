import type { CSSProperties } from 'react'
// ?inline or the mask breaks on file://
import beeldmerk from '../assets/beeldmerk.png?inline'
import woordmerk from '../assets/woordmerk.png'
import { WOORDMERK } from '../assets/woordmerk'

interface LogoProps {
  className?: string
  label?: string
}

function Logo({ src, ratio, className = '', label }: LogoProps & { src: string; ratio: string }) {
  const mask = `url(${src}) center / contain no-repeat`
  const style: CSSProperties = { aspectRatio: ratio, WebkitMask: mask, mask }
  return (
    <span role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      className={`block shrink-0 bg-current ${className}`} style={style} />
  )
}

export const Mark = (p: LogoProps) => <Logo src={beeldmerk} ratio="276 / 317" {...p} />
export const Wordmark = (p: LogoProps) => <Logo src={woordmerk} ratio="782 / 221" {...p} />

export function WordmarkVector({ className = '', label }: LogoProps) {
  return (
    <svg viewBox={`0 0 ${WOORDMERK.width} ${WOORDMERK.height}`} className={`block ${className}`} fill="currentColor"
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      <path fillRule="evenodd" d={WOORDMERK.d} />
    </svg>
  )
}
