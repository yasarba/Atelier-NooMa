import { flushSync } from 'react-dom'

// filters, the verlanglijst and search results: a copy of the old list fades out over the new one.
// no view transition, that blocked clicks while it ran and flashed at the end
export function rearrange(update: () => void, list = document.querySelector<HTMLElement>('main [data-lijst]')) {
  if (!list || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return update()
  const box = list.getBoundingClientRect()
  const ghost = list.cloneNode(true) as HTMLElement
  ghost.removeAttribute('data-lijst')
  ghost.classList.remove('rise-next')
  ghost.inert = true
  ghost.setAttribute('aria-hidden', 'true')
  Object.assign(ghost.style, {
    position: 'absolute', margin: '0', zIndex: '1', pointerEvents: 'none', background: 'var(--paper)',
    width: `${box.width}px`, height: `${box.height}px`,
  })
  flushSync(update)
  // a longer new list: the paper of the copy covers the extra rows too, else they just popped in
  ghost.style.height = `${Math.max(box.height, list.getBoundingClientRect().height)}px`

  // right after the list, so its under the ones that are still fading when u click fast
  list.after(ghost)
  const base = ghost.offsetParent ?? document.body
  const at = base.getBoundingClientRect()
  ghost.style.top = `${box.top - at.top + base.scrollTop}px`
  ghost.style.left = `${box.left - at.left + base.scrollLeft}px`
  ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease-out', fill: 'forwards' }).onfinish = () => ghost.remove()
}
