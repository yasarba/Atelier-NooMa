import type { AnchorHTMLAttributes, ComponentPropsWithRef, MouseEvent } from 'react'
import { Link as RouterLink } from 'react-router'
import { useNav, type GoOptions, type Page } from '../lib/route'

type Props = Omit<ComponentPropsWithRef<'a'>, 'href'> & GoOptions & { to: Page }

// keeps language and house style and plays the page transition
export function Link({ to, anchor, config, order, item, rent, onClick, ...rest }: Props) {
  const { go, target } = useNav()
  const options = { anchor, config, order, item, rent }

  const click = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    const newTab = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    if (event.defaultPrevented || newTab) return
    event.preventDefault()
    go(to, options)
  }

  return <RouterLink to={target(to, options)} onClick={click} {...rest} />
}

export function Placeholder(props: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  return <a href="#" {...props} onClick={(event) => event.preventDefault()} />
}
