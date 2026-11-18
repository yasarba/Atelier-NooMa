import { useSyncExternalStore } from 'react'

const TALL = '(max-aspect-ratio: 1/1)'

function subscribe(onChange: () => void) {
  const query = window.matchMedia(TALL)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function readPortrait() {
  return window.matchMedia(TALL).matches
}

export function usePortrait() {
  return useSyncExternalStore(subscribe, readPortrait)
}
