import { useCallback, useEffect, useRef, useState } from 'react'
import * as FinancialsService from '../services/FinancialsService'
import { ApiError } from '../services/API'
import { FINANCIALS_PATH } from '../constants/statements'
import type { FilingStatements } from '../services/types/FinancialsTypes'

// A company's cached financial statements, one entry per filing (newest first).
export function useFinancials(tckr: string, basePath: string = FINANCIALS_PATH) {
  // Data is stored with the ticker it was fetched for, so another ticker's statements are never shown.
  const [data, setData] = useState<{ key: string; filings: FilingStatements[] }>({ key: '', filings: [] })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const latest = useRef(0)

  const refresh = useCallback(async () => {
    const id = ++latest.current
    setLoading(true)
    setError(null)
    try {
      const filings = await FinancialsService.getFinancials(tckr, basePath)
      if (id === latest.current) setData({ key: tckr, filings })
    } catch (err) {
      if (id !== latest.current) return
      setData({ key: tckr, filings: [] })
      setError(err instanceof ApiError ? err.detail : 'Failed to load financial statements')
    } finally {
      if (id === latest.current) setLoading(false)
    }
  }, [tckr, basePath])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetches statements for the current ticker on mount and whenever they change
    refresh()
  }, [refresh])

  const current = data.key === tckr
  // Not loaded until data for this ticker has arrived (avoids a false "empty" right after a switch).
  return { filings: current ? data.filings : [], error, loading: loading || !current, refresh }
}
