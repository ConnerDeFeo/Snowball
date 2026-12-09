import { useCallback, useReducer, useRef } from 'react'
import * as DocumentService from '../services/DocumentService'
import * as EvidenceService from '../services/EvidenceService'
import { ApiError } from '../services/API'
import { useToast } from './useToast'
import { evidenceRunReducer, initialRunState } from './evidenceRunReducer'
import type { EvidenceScope } from '../services/EvidenceService'
import type { EvidenceCategory } from '../services/types/EvidenceTypes'

export type RunTarget =
  | { kind: 'documents-only'; year?: number } // no year = default window / new filings
  | { kind: 'checklist' }
  | { kind: 'category'; categoryId: string }
  | { kind: 'question'; categoryId: string; questionId: string }

interface UseEvidenceRunOptions {
  tckr: string
  onResult: (categories: EvidenceCategory[]) => void
}

function scopeOf(target: RunTarget): EvidenceScope {
  if (target.kind === 'category') return { categoryId: target.categoryId }
  if (target.kind === 'question') return { categoryId: target.categoryId, questionId: target.questionId }
  return {}
}

export function useEvidenceRun({ tckr, onResult }: UseEvidenceRunOptions) {
  const [state, dispatch] = useReducer(evidenceRunReducer, initialRunState)
  const controllerRef = useRef<AbortController | null>(null)
  const activeRef = useRef(false)
  const { showToast } = useToast()

  const cancel = useCallback(() => {
    controllerRef.current?.abort()
    activeRef.current = false
    dispatch({ type: 'reset' })
  }, [])

  const start = useCallback(
    async (target: RunTarget) => {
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

      const docsStart = (total: number, counts: Record<string, number>) => dispatch({ type: 'docs-start', total, counts })
      const docsProgress = (completed: number, total: number, form: string) =>
        dispatch({ type: 'docs-progress', completed, total, form })

      try {
        if (target.kind === 'documents-only') {
          await DocumentService.streamDocuments(
            tckr,
            target.year,
            (frame) => {
              if (frame.type === 'start') docsStart(frame.total, frame.counts)
              else if (frame.type === 'progress') docsProgress(frame.completed, frame.total, frame.form)
              else if (frame.type === 'error') fail(frame.detail)
            },
            controller.signal,
          )
          if (!failed) dispatch({ type: 'done' })
          return
        }

        // The run itself downloads any filing years its questions need first (docs_* frames).
        dispatch({ type: 'begin-run' })
        await EvidenceService.streamEvidenceRun(
          tckr,
          scopeOf(target),
          (frame) => {
            if (frame.type === 'docs_start') docsStart(frame.total, frame.counts)
            else if (frame.type === 'docs_progress') docsProgress(frame.completed, frame.total, frame.form)
            else if (frame.type === 'start') dispatch({ type: 'run-start', total: frame.total, cached: frame.cached })
            else if (frame.type === 'progress')
              dispatch({
                type: 'run-progress',
                completed: frame.completed,
                total: frame.total,
                current: { form: frame.form, year: frame.year, section: frame.section },
              })
            else if (frame.type === 'result') {
              onResult(frame.categories)
              dispatch({ type: 'done' })
            } else if (frame.type === 'error') fail(frame.detail)
          },
          controller.signal,
        )
      } catch (err) {
        fail(err instanceof ApiError ? err.detail : 'Checklist run failed')
      } finally {
        activeRef.current = false
      }
    },
    [tckr, onResult, showToast],
  )

  return { state, start, cancel }
}
