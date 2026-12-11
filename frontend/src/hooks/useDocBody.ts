import { useEffect, useState } from 'react'
import { errorMessage } from '../services/API'

export type LoadDocBody = (tckr: string, id: string) => Promise<{ markdown: string }>

// Markdown body of one filing, loaded when it is selected. `load` must be a stable function.
export function useDocBody(tckr: string, id: string, load: LoadDocBody, errorText: string) {
  // Stored with the id it was fetched for, so a previous filing is never shown for the new selection.
  const [data, setData] = useState<{ id: string; markdown: string; error: string | null }>({ id: '', markdown: '', error: null })

  useEffect(() => {
    let cancelled = false
    load(tckr, id)
      .then((body) => !cancelled && setData({ id, markdown: body.markdown, error: null }))
      .catch((err) => !cancelled && setData({ id, markdown: '', error: errorMessage(err, errorText) }))
    return () => { cancelled = true }
  }, [tckr, id, load, errorText])

  const current = data.id === id
  return { markdown: current ? data.markdown : '', error: current ? data.error : null, loading: !current }
}
