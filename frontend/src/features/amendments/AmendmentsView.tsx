import EmptyState from '../../shared/EmptyState'
import Spinner from '../../shared/Spinner'
import FilingList from '../../shared/FilingList'
import AmendmentDocument from './AmendmentDocument'
import type { DocSelection } from '../../hooks/useDocSelection'
import type { AmendmentFiling } from '../../services/types/AmendmentsTypes'

interface AmendmentsViewProps {
  tckr: string
  selection: DocSelection
  filings: AmendmentFiling[]
  loading: boolean
  error: string | null
  onRetry: () => void
  fetching: boolean
}

function AmendmentsView({ tckr, selection, filings, loading, error, onRetry, fetching }: AmendmentsViewProps) {
  if (loading && filings.length === 0) {
    return <div className="h-64 animate-pulse rounded-2xl bg-secondary-ice" />
  }
  if (error) {
    return (
      <EmptyState
        title="Couldn't load amendments"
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
        title="No amendments"
        description="No 10-K/A or 10-Q/A filings loaded."
        action={fetching && <span className="flex items-center gap-2 text-sm text-slate-500"><Spinner /> Fetching filings…</span>}
      />
    )
  }

  const selected = filings.find((f) => f.id === selection.selectedId)
  if (selected) return <AmendmentDocument tckr={tckr} filing={selected} selection={selection} />
  return <FilingList filings={filings} onSelect={selection.open} />
}

export default AmendmentsView
