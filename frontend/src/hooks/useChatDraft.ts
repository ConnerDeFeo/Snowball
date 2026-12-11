import { useState } from 'react'

// Unsent chat input, held above the chat view so it survives switching tabs.
export function useChatDraft() {
  const [text, setText] = useState('')
  return { text, setText }
}
