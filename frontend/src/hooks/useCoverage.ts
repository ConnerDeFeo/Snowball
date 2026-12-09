import { useCallback, useEffect, useRef, useState } from 'react'
import * as CompanyService from '../services/CompanyService'
import type { Coverage } from '../services/CompanyService'

const EMPTY: Coverage = { years_loaded: [], no_earlier: false }

// Which filing years are loaded for the ticker (ascending), and whether nothing exists before the oldest.
export function useCoverage(tckr: string) {
  // Stored with the ticker it was fetched for, so another ticker's years are never shown.
  const [data, setData] = useState<{ tckr: string; coverage: Coverage }>({ tckr: '', coverage: EMPTY })
  const latest = useRef(0)

  const refresh = useCallback(async () => {
    const id = ++latest.current
    try {
      const coverage = await CompanyService.getCoverage(tckr)
      if (id === latest.current) setData({ tckr, coverage })
    } catch {
      if (id === latest.current) setData({ tckr, coverage: EMPTY })
    }
  }, [tckr])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads coverage for the current ticker on mount and when it changes
    refresh()
  }, [refresh])

  const loaded = data.tckr === tckr
  const coverage = loaded ? data.coverage : EMPTY
  return { yearsLoaded: coverage.years_loaded, noEarlier: coverage.no_earlier, loading: !loaded, refresh }
}
