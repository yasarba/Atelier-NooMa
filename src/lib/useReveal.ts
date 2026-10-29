import { useEffect, useRef } from 'react'

// adds data-shown once its in view, css does the rest
// ready: else a title thats on screen at load rises during the page transition
export function useReveal<T extends Element>(threshold = 0.2, ready = true) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !ready) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.setAttribute('data-shown', '')
        observer.disconnect()
      },
      { threshold },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold, ready])

  return ref
}
