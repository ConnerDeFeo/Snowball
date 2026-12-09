import { useCallback, useEffect, useRef, useState } from 'react'
import * as InsidersService from '../services/InsidersService'
import { ApiError } from '../services/API'
import type { InsiderFiling } from '../services/types/InsidersTypes'

// Cached insider filings with their transactions (newest first).
export function useInsiders(tckr: string) {
  // Data is stored with the ticker it was fetched for, so another ticker's filings are never shown.
  const [data, setData] = useState<{ key: string; filings: InsiderFiling[] }>({ key: '', filings: [] })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const latest = useRef(0)

  const refresh = useCallback(async () => {
    const id = ++latest.current
    setLoading(true)
    setError(null)
    try {
      const filings = await InsidersService.getInsiders(tckr)
      if (id === latest.current) setData({ key: tckr, filings })
    } catch (err) {
      if (id !== latest.current) return
      setData({ key: tckr, filings: [] })
      setError(err instanceof ApiError ? err.detail : 'Failed to load insider filings')
    } finally {
      if (id === latest.current) setLoading(false)
    }
  }, [tckr])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetches filings for the current ticker on mount and whenever they change
    refresh()
  }, [refresh])

  const current = data.key === tckr
  return { filings: current ? data.filings : [], error, loading: loading || !current, refresh }
}
