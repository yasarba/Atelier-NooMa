import type { AnchorHTMLAttributes, ComponentPropsWithRef, MouseEvent } from 'react'
import { useNav, type GoOptions, type Page } from '../lib/route'

type Props = Omit<ComponentPropsWithRef<'a'>, 'href'> & GoOptions & { to: Page }

// real href for new tabs; a normal click stays in the app
export function Link({ to, anchor, config, order, item, rent, product, onClick, ...rest }: Props) {
  const { go, href } = useNav()
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    go(to, { anchor, config, order, item, rent, product })
  }
  return <a href={href(to, { anchor, config, order, item, rent, product })} onClick={click} {...rest} />
}

export function Placeholder(props: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  return <a href="#" {...props} onClick={(e) => e.preventDefault()} />
}
