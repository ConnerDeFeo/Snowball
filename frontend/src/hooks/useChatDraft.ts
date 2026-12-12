import { useState } from 'react'

// Unsent chat input, held above the chat view so it survives switching tabs.
// Plain storage, not state, so typing never re-renders the page; the composer keeps its own state for display.
export function useChatDraft() {
  const [draft] = useState(() => {
    let text = ''
    return { get: () => text, set: (value: string) => { text = value } }
  })
  return draft
}
