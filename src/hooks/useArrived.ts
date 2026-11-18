import { useEffect, useState } from 'react'
import { pageTransition } from '../lib/route'

const MAX_WAIT_MS = 2500

// waits for melodrama and the page transition
export function useArrived(also = true) {
  const [fonts, setFonts] = useState(() => document.fonts.check('500 1em Melodrama'))
  const [settled, setSettled] = useState(false)
  const [late, setLate] = useState(false)

  useEffect(() => {
    let live = true
    pageTransition().finally(() => live && setSettled(true))
    document.fonts.load('500 1em Melodrama').finally(() => live && setFonts(true))
    const timer = window.setTimeout(() => setLate(true), MAX_WAIT_MS)
    return () => {
      live = false
      window.clearTimeout(timer)
    }
  }, [])

  return settled && ((fonts && also) || late)
}
