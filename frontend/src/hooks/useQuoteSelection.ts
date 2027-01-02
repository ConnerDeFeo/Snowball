import { useCallback, useEffect, useState } from 'react'

const QUOTABLE = '[data-quotable]'

export interface QuoteSelection {
  text: string
  top: number
  left: number
}

// Reads the highlighted answer text, trimming a selection that runs past the answer it started in.
function readSelection(): QuoteSelection | null {
  const selection = window.getSelection()
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null
  const range = selection.getRangeAt(0).cloneRange()
  const start = range.startContainer
  const wrapper = (start instanceof Element ? start : start.parentElement)?.closest(QUOTABLE)
  if (!wrapper) return null
  if (!wrapper.contains(range.endContainer)) {
    range.setEnd(wrapper, wrapper.childNodes.length)
    selection.removeAllRanges()
    selection.addRange(range)
  }
  const text = selection.toString().trim()
  if (!text) return null
  const rect = range.getBoundingClientRect()
  return { text, top: rect.bottom, left: rect.left + rect.width / 2 }
}

export function useQuoteSelection() {
  const [quoteSelection, setQuoteSelection] = useState<QuoteSelection | null>(null)

  const clear = useCallback(() => {
    window.getSelection()?.removeAllRanges()
    setQuoteSelection(null)
  }, [])

  useEffect(() => {
    let frame = 0
    // Next frame: clicking on a highlight only collapses it after mouseup.
    const read = () => {
      frame = requestAnimationFrame(() => setQuoteSelection(readSelection()))
    }
    const hide = () => setQuoteSelection(null)
    const hideIfCollapsed = () => {
      if (window.getSelection()?.isCollapsed) hide()
    }
    document.addEventListener('mouseup', read)
    document.addEventListener('selectionchange', hideIfCollapsed)
    document.addEventListener('scroll', hide, true) // capture: scroll events don't bubble
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('mouseup', read)
      document.removeEventListener('selectionchange', hideIfCollapsed)
      document.removeEventListener('scroll', hide, true)
    }
  }, [])

  return { quoteSelection, clear }
}
