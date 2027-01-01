export type FetchState =
  | { phase: 'idle' }
  | { phase: 'fetching-docs'; completed: number; total: number; counts?: Record<string, number>; currentForm?: string }
  | { phase: 'done' }
  | { phase: 'error'; detail: string }

// Filings are downloading.
export function isFetchActive(state: FetchState): state is Extract<FetchState, { phase: 'fetching-docs' }> {
  return state.phase === 'fetching-docs'
}

export type FetchAction =
  | { type: 'reset' }
  | { type: 'docs-start'; total: number; counts: Record<string, number> }
  | { type: 'docs-progress'; completed: number; total: number; form: string }
  | { type: 'done' }
  | { type: 'error'; detail: string }

export function filingsFetchReducer(state: FetchState, action: FetchAction): FetchState {
  switch (action.type) {
    case 'reset':
      return { phase: 'idle' }
    case 'docs-start':
      return { phase: 'fetching-docs', completed: 0, total: action.total, counts: action.counts }
    case 'docs-progress':
      return {
        phase: 'fetching-docs',
        completed: action.completed,
        total: action.total,
        counts: state.phase === 'fetching-docs' ? state.counts : undefined,
        currentForm: action.form,
      }
    case 'done':
      return { phase: 'done' }
    case 'error':
      return { phase: 'error', detail: action.detail }
    default:
      return state
  }
}

export const initialFetchState: FetchState = { phase: 'idle' }
