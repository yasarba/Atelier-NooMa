import { useEffect, useState } from 'react'

const TALL = '(max-aspect-ratio: 1/1)'

export function usePortrait() {
  const [portrait, setPortrait] = useState(() => window.matchMedia(TALL).matches)
  useEffect(() => {
    const query = window.matchMedia(TALL)
    const update = () => setPortrait(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return portrait
}
