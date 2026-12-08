import { useCallback, useEffect, useRef, useState } from 'react'
import * as AmendmentsService from '../services/AmendmentsService'
import { ApiError } from '../services/API'
import type { YearRange } from '../constants/yearRange'
import type { AmendmentFiling } from '../services/types/AmendmentsTypes'

// Cached 10-K/A and 10-Q/A filings for the range, newest first.
export function useAmendments(tckr: string, range: YearRange) {
  const key = `${tckr}:${range.start}-${range.end}`
  // Data is stored with the key it was fetched for, so another ticker's filings are never shown.
  const [data, setData] = useState<{ key: string; filings: AmendmentFiling[] }>({ key: '', filings: [] })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const latest = useRef(0)

  const refresh = useCallback(async () => {
    const id = ++latest.current
    setLoading(true)
    setError(null)
    try {
      const filings = await AmendmentsService.getAmendments(tckr, range)
      if (id === latest.current) setData({ key, filings })
    } catch (err) {
      if (id !== latest.current) return
      setData({ key, filings: [] })
      setError(err instanceof ApiError ? err.detail : 'Failed to load amendments')
    } finally {
      if (id === latest.current) setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- range is a fresh object each render; key covers its primitives
  }, [key])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetches filings for the current tckr/range on mount and whenever they change
    refresh()
  }, [refresh])

  const current = data.key === key
  return { filings: current ? data.filings : [], error, loading: loading || !current, refresh }
}
