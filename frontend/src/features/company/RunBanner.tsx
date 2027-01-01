import ProgressBar from '../../shared/ProgressBar'
import type { FetchState } from '../../hooks/filingsFetchReducer'

interface RunBannerProps {
  state: FetchState
}

// Compact filings-download progress: a bar with a short title, and the current form below it.
function RunBanner({ state }: RunBannerProps) {
  if (state.phase === 'idle' || state.phase === 'done') return null

  if (state.phase === 'error') {
    return <p className="text-sm font-medium text-rose-700">{state.detail}</p>
  }

  const label = state.total > 0 ? `Filings ${state.completed}/${state.total}` : 'Filings…'

  return (
    <div>
      <ProgressBar completed={state.completed} total={state.total} label={label} />
      {state.currentForm && <p className="mt-1 truncate text-xs text-slate-400">{state.currentForm}</p>}
    </div>
  )
}

export default RunBanner
