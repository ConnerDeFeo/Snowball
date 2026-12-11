import { useCallback, useMemo, useState } from 'react'
import { useEvidence } from './useEvidence'
import { mergeEvidence } from '../features/company/mergeEvidence'
import { countAnswered } from '../features/company/evidenceStats'
import type { EvidenceCategory } from '../services/types/EvidenceTypes'

// Stored evidence with this tab's run results layered on top.
export function useCompanyEvidence(tckr: string) {
  const { serverEvidence, error, loading, refresh } = useEvidence(tckr)
  const [sessionEvidence, setSessionEvidence] = useState<EvidenceCategory[]>([])

  const addResults = useCallback(
    (categories: EvidenceCategory[]) => setSessionEvidence((prev) => [...prev, ...categories]),
    [],
  )
  const clearResults = useCallback(() => setSessionEvidence([]), [])

  // Memoized because the page re-renders on every chat token and run-progress frame.
  const categories = useMemo(() => mergeEvidence(serverEvidence, sessionEvidence), [serverEvidence, sessionEvidence])
  const count = useMemo(() => {
    const answered = categories.reduce((sum, c) => sum + countAnswered(c), 0)
    const total = categories.reduce((sum, c) => sum + c.questions.length, 0)
    return total > 0 ? `${answered}/${total}` : ''
  }, [categories])

  return { categories, count, error, loading, refresh, addResults, clearResults }
}
