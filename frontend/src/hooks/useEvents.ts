import { useCallback, useEffect, useRef, useState } from 'react'
import * as EventsService from '../services/EventsService'
import { ApiError } from '../services/API'
import type { EventMeta } from '../services/types/EventsTypes'

// Cached 8-K metadata (newest first).
export function useEvents(tckr: string) {
  // Data is stored with the ticker it was fetched for, so another ticker's events are never shown.
  const [data, setData] = useState<{ key: string; events: EventMeta[] }>({ key: '', events: [] })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const latest = useRef(0)

  const refresh = useCallback(async () => {
    const id = ++latest.current
    setLoading(true)
    setError(null)
    try {
      const events = await EventsService.getEvents(tckr)
      if (id === latest.current) setData({ key: tckr, events })
    } catch (err) {
      if (id !== latest.current) return
      setData({ key: tckr, events: [] })
      setError(err instanceof ApiError ? err.detail : 'Failed to load events')
    } finally {
      if (id === latest.current) setLoading(false)
    }
  }, [tckr])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetches events for the current ticker on mount and whenever they change
    refresh()
  }, [refresh])

  const current = data.key === tckr
  return { events: current ? data.events : [], error, loading: loading || !current, refresh }
}
