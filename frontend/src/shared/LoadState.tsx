import EmptyState from './EmptyState'
import RetryButton from './RetryButton'
import Spinner from './Spinner'
import type { TickerData } from '../hooks/useTickerData'

interface LoadStateProps {
  list: TickerData<unknown>
  fetching: boolean // filings are being downloaded right now
  errorTitle: string
  emptyTitle: string
  emptyText: string
  children: () => React.ReactNode // only called once there is something to show
}

// The skeleton, error and empty states every filing list shares.
function LoadState({ list, fetching, errorTitle, emptyTitle, emptyText, children }: LoadStateProps) {
  const empty = list.data.length === 0

  if (list.loading && empty) return <div className="h-64 animate-pulse rounded-2xl bg-secondary-ice" />
  if (list.error) {
    return <EmptyState title={errorTitle} description={list.error} action={<RetryButton onClick={list.refresh} />} />
  }
  if (empty) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyText}
        action={fetching && <span className="flex items-center gap-2 text-sm text-slate-500"><Spinner /> Fetching filings…</span>}
      />
    )
  }

  return children()
}

export default LoadState
