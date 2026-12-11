import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '../services/API'

// A ticker's cached list (filings, events...). `load` must be a stable function, not an inline arrow.
export function useTickerData<T>(tckr: string, load: (tckr: string) => Promise<T[]>, errorText: string) {
  // Data is stored with the ticker it was fetched for, so another ticker's items are never shown.
  const [stored, setStored] = useState<{ key: string; items: T[] }>({ key: '', items: [] })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const latest = useRef(0)

  const refresh = useCallback(async () => {
    const id = ++latest.current
    setLoading(true)
    setError(null)
    try {
      const items = await load(tckr)
      if (id === latest.current) setStored({ key: tckr, items })
    } catch (err) {
      if (id !== latest.current) return
      setStored({ key: tckr, items: [] })
      setError(errorMessage(err, errorText))
    } finally {
      if (id === latest.current) setLoading(false)
    }
  }, [tckr, load, errorText])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetches for the current ticker on mount and whenever it changes
    refresh()
  }, [refresh])

  const current = stored.key === tckr
  // Not loaded until data for this ticker has arrived (avoids a false "empty" right after a switch).
  return { data: current ? stored.items : [], error, loading: loading || !current, refresh }
}

export type TickerData<T> = ReturnType<typeof useTickerData<T>>
