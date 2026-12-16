import { useLayoutEffect, useState, type CSSProperties, type RefObject } from 'react'

const GAP = 4
const MAX_HEIGHT = 288

// Fixed-position style for a box sitting just above `anchor`, kept in place as
// the page scrolls or resizes. Being fixed, no scroll container can clip it.
export function useBoxAbove(anchor: RefObject<HTMLElement | null>): CSSProperties | undefined {
  const [style, setStyle] = useState<CSSProperties>()

  useLayoutEffect(() => {
    function place() {
      const rect = anchor.current?.getBoundingClientRect()
      if (!rect) return
      setStyle({
        left: rect.left,
        width: rect.width,
        bottom: window.innerHeight - rect.top + GAP,
        maxHeight: Math.min(MAX_HEIGHT, rect.top - GAP * 2),
      })
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [anchor])

  return style
}
