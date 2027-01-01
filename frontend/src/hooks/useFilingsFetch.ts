import { useCallback, useReducer, useRef } from 'react'
import * as DocumentService from '../services/DocumentService'
import { errorMessage } from '../services/API'
import { useToast } from './useToast'
import { filingsFetchReducer, initialFetchState } from './filingsFetchReducer'

export function useFilingsFetch(tckr: string) {
  const [state, dispatch] = useReducer(filingsFetchReducer, initialFetchState)
  const controllerRef = useRef<AbortController | null>(null)
  const activeRef = useRef(false)
  const { showToast } = useToast()

  const cancel = useCallback(() => {
    controllerRef.current?.abort()
    activeRef.current = false
    dispatch({ type: 'reset' })
  }, [])

  // No year = the default window (also picks up new filings); a year loads just that filing year.
  const start = useCallback(
    async (year?: number) => {
      if (activeRef.current) return
      activeRef.current = true
      const controller = new AbortController()
      controllerRef.current = controller
      dispatch({ type: 'reset' })
      let failed = false

      const fail = (detail: string) => {
        failed = true
        dispatch({ type: 'error', detail })
        showToast({ kind: 'error', message: detail })
      }

      try {
        await DocumentService.streamDocuments(
          tckr,
          year,
          (frame) => {
            if (frame.type === 'start') dispatch({ type: 'docs-start', total: frame.total, counts: frame.counts })
            else if (frame.type === 'progress')
              dispatch({ type: 'docs-progress', completed: frame.completed, total: frame.total, form: frame.form })
            else if (frame.type === 'error') fail(frame.detail)
          },
          controller.signal,
        )
        if (!failed) dispatch({ type: 'done' })
      } catch (err) {
        fail(errorMessage(err, 'Fetching filings failed'))
      } finally {
        activeRef.current = false
      }
    },
    [tckr, showToast],
  )

  return { state, start, cancel }
}
