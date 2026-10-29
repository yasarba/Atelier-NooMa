import { flushSync } from 'react-dom'

const ghosts: HTMLElement[] = []

// filters and the verlanglijst: a copy of the old list fades out over the new one.
// no view transition, that blocked clicks while it ran and flashed at the end
export function rearrange(update: () => void) {
  const list = document.querySelector<HTMLElement>('[data-lijst]')
  if (!list || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return update()
  const box = list.getBoundingClientRect()
  const ghost = list.cloneNode(true) as HTMLElement
  ghost.removeAttribute('data-lijst')
  ghost.classList.remove('rise-next')
  ghost.inert = true
  ghost.setAttribute('aria-hidden', 'true')
  Object.assign(ghost.style, {
    position: 'absolute', margin: '0', zIndex: '30', pointerEvents: 'none', background: 'var(--paper)',
    width: `${box.width}px`, height: `${box.height}px`,
  })
  flushSync(update)

  // clicking fast: under the ones still fading, so nothing jumps
  if (ghosts.length) ghosts[0].before(ghost)
  else list.closest('[data-huisstijl]')?.append(ghost)
  ghosts.unshift(ghost)
  const base = (ghost.offsetParent ?? document.body).getBoundingClientRect()
  ghost.style.top = `${box.top - base.top}px`
  ghost.style.left = `${box.left - base.left}px`
  ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease-out', fill: 'forwards' }).onfinish = () => {
    ghost.remove()
    ghosts.splice(ghosts.indexOf(ghost), 1)
  }
}
