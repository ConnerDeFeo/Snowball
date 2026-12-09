import { useRef, useState } from 'react'

// Which document is open and how far it's scrolled, held above the view so both survive switching tabs.
export function useDocSelection() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const scrollTop = useRef(0)

  function open(id: string) {
    scrollTop.current = 0
    setSelectedId(id)
  }

  function back() {
    setSelectedId(null)
  }

  return { selectedId, scrollTop, open, back }
}

export type DocSelection = ReturnType<typeof useDocSelection>
