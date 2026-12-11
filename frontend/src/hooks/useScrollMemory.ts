import { useLayoutEffect, useRef } from 'react'
import type { RefObject, UIEvent } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'

// Lives outside React so positions survive a view unmounting. Cleared by a page reload.
const positions = new Map<string, number>()
const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const

// Remembers a scroll container's position per page and tab; `extra` separates sub-views within one.
export function useScrollMemory(extra = '', existingRef?: RefObject<HTMLDivElement | null>) {
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()
  const key = `${pathname}|${searchParams.get('view') ?? ''}|${extra}`
  const ownRef = useRef<HTMLDivElement>(null)
  const ref = existingRef ?? ownRef

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const target = positions.get(key) ?? 0
    el.scrollTop = target
    if (el.scrollTop >= target) return

    // Some content loads after mount, so retry as it arrives, until the user takes over.
    const observer = new MutationObserver(() => {
      el.scrollTop = target
      if (el.scrollTop >= target) stop()
    })
    function stop() {
      observer.disconnect()
      USER_SCROLL_EVENTS.forEach((name) => el?.removeEventListener(name, stop))
    }
    observer.observe(el, { childList: true, subtree: true })
    USER_SCROLL_EVENTS.forEach((name) => el.addEventListener(name, stop))
    return stop
  }, [key, ref])

  function onScroll(e: UIEvent<HTMLElement>) {
    positions.set(key, e.currentTarget.scrollTop)
  }

  return { ref, onScroll }
}
