import { useEffect, useState } from 'react'
import * as ProxyService from '../services/ProxyService'
import { ApiError } from '../services/API'

// Markdown body of one proxy statement, loaded when it is selected.
export function useProxy(tckr: string, id: string | null) {
  // Stored with the id it was fetched for, so a previous filing is never shown for the new selection.
  const [data, setData] = useState<{ id: string; markdown: string; error: string | null }>({ id: '', markdown: '', error: null })

  useEffect(() => {
    if (!id) return
    let cancelled = false
    ProxyService.getProxy(tckr, id)
      .then((body) => !cancelled && setData({ id, markdown: body.markdown, error: null }))
      .catch((err) => !cancelled && setData({ id, markdown: '', error: err instanceof ApiError ? err.detail : 'Failed to load proxy statement' }))
    return () => { cancelled = true }
  }, [tckr, id])

  const current = data.id === id
  return { markdown: current ? data.markdown : '', error: current ? data.error : null, loading: !!id && !current }
}
