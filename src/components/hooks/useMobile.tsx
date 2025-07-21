import { useEffect, useState } from 'react'

interface UseMobileOptions {
  maxWidth?: number
}

export function useMobile(options?: UseMobileOptions): boolean {
  const maxWidth = options?.maxWidth ?? 768
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia(`(max-width: ${maxWidth}px)`).matches
  })

  useEffect(() => {
    const mediaQuery = window.matchMedia(`(max-width: ${maxWidth}px)`)
    function handleChange() {
      setIsMobile(mediaQuery.matches)
    }
    mediaQuery.addEventListener('change', handleChange)
    setIsMobile(mediaQuery.matches)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [maxWidth])

  return isMobile
}
