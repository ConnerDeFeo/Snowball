import EmptyState from '../../shared/EmptyState'
import Spinner from '../../shared/Spinner'
import TransactionsTable from './TransactionsTable'
import type { InsiderFiling } from '../../services/types/InsidersTypes'

interface InsidersViewProps {
  filings: InsiderFiling[]
  loading: boolean
  error: string | null
  onRetry: () => void
  fetching: boolean
}

function InsidersView({ filings, loading, error, onRetry, fetching }: InsidersViewProps) {
  if (loading && filings.length === 0) {
    return <div className="h-64 animate-pulse rounded-2xl bg-secondary-ice" />
  }
  if (error) {
    return (
      <EmptyState
        title="Couldn't load insider filings"
        description={error}
        action={
          <button onClick={onRetry} className="text-sm font-semibold text-secondary-deep underline">
            Retry
          </button>
        }
      />
    )
  }
  if (filings.length === 0) {
    return (
      <EmptyState
        title="No insider filings yet"
        description="Fetch filings to see insider transactions here."
        action={fetching && <span className="flex items-center gap-2 text-sm text-slate-500"><Spinner /> Fetching filings…</span>}
      />
    )
  }

  return <TransactionsTable filings={filings} />
}

export default InsidersView
