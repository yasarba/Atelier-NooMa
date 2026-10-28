import { useEffect, useState } from 'react'
import { pageTransition } from './route'

// waits for melodrama, otherwise the title swaps font halfway through coming in, and for the page transition.
// also is anything else to wait for (the hero room). after 2.5s it goes anyway, slow connection
export function useArrived(also = true) {
  const [fonts, setFonts] = useState(() => document.fonts.check('500 1em Melodrama'))
  const [settled, setSettled] = useState(false)
  const [late, setLate] = useState(false)

  useEffect(() => {
    let live = true
    pageTransition().finally(() => live && setSettled(true))
    document.fonts.load('500 1em Melodrama').finally(() => live && setFonts(true))
    const timer = window.setTimeout(() => setLate(true), 2500)
    return () => {
      live = false
      window.clearTimeout(timer)
    }
  }, [])

  return settled && ((fonts && also) || late)
}
