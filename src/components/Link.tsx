import type { ComponentPropsWithRef, HTMLAttributes, MouseEvent } from 'react'
import { Link as RouterLink } from 'react-router'
import { useNav, type GoOptions, type Page } from '../lib/route'

type Props = Omit<ComponentPropsWithRef<'a'>, 'href'> & GoOptions & { to: Page }

// not react routers own link: this one carries language and house style along
export function Link({ to, anchor, config, orderId, sofaId, line, rent, onClick, ...rest }: Props) {
  const { go, linkTarget } = useNav()
  const options = { anchor, config, orderId, sofaId, line, rent }

  const click = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    const newTab = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    if (event.defaultPrevented || newTab) return
    event.preventDefault()
    go(to, options)
  }

  return <RouterLink to={linkTarget(to, options)} onClick={click} {...rest} />
}

// looks like a link for a page that doesnt exist yet
export function Placeholder(props: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} />
}
