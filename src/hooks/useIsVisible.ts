import { useEffect, useState, type RefObject } from 'react'

/**
 * true selama elemen terlihat di layar DAN tab browser aktif.
 * Dipakai untuk menghentikan rendering 3D saat tidak dilihat (hemat baterai HP).
 */
export function useIsVisible(ref: RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(true)
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden)

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  useEffect(() => {
    const handle = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', handle)
    return () => document.removeEventListener('visibilitychange', handle)
  }, [])

  return inView && pageVisible
}
