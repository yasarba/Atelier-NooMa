import type { CSSProperties } from 'react'
// ?inline or the mask breaks on file://
import beeldmerk from '../assets/beeldmerk.png?inline'
import woordmerk from '../assets/woordmerk.png'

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

export const Mark = (props: LogoProps) => <Logo src={beeldmerk} ratio="276 / 317" {...props} />
export const Wordmark = (props: LogoProps) => <Logo src={woordmerk} ratio="782 / 221" {...props} />
