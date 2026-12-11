import { useCallback, useState } from 'react'

const CONFIRM_MS = 3000

// Two-click confirm: the first confirm() arms it for a few seconds and returns false.
export function useConfirm() {
  const [confirming, setConfirming] = useState(false)
  const reset = useCallback(() => setConfirming(false), [])

  function confirm(): boolean {
    if (confirming) return true
    setConfirming(true)
    setTimeout(reset, CONFIRM_MS)
    return false
  }

  return { confirming, confirm, reset }
}
