import { flushSync } from 'react-dom'
import { prefersReducedMotion } from './motion'

// a view transition blocked clicks and flashed
export function rearrange(update: () => void, list = document.querySelector<HTMLElement>('main [data-list]')) {
  if (!list || prefersReducedMotion()) return update()
  const box = list.getBoundingClientRect()
  const ghost = list.cloneNode(true) as HTMLElement
  ghost.removeAttribute('data-list')
  ghost.classList.remove('rise-next')
  ghost.inert = true
  ghost.setAttribute('aria-hidden', 'true')
  Object.assign(ghost.style, {
    position: 'absolute',
    margin: '0',
    zIndex: '1',
    pointerEvents: 'none',
    background: 'var(--paper)',
    width: `${box.width}px`,
    height: `${box.height}px`,
  })
  flushSync(update)
  // as tall as the new list too, else the extra rows pop in
  ghost.style.height = `${Math.max(box.height, list.getBoundingClientRect().height)}px`

  // right after the list, so its under copies that are still fading
  list.after(ghost)
  const base = ghost.offsetParent ?? document.body
  const at = base.getBoundingClientRect()
  ghost.style.top = `${box.top - at.top + base.scrollTop}px`
  ghost.style.left = `${box.left - at.left + base.scrollLeft}px`
  ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease-out', fill: 'forwards' }).onfinish =
    () => ghost.remove()
}
