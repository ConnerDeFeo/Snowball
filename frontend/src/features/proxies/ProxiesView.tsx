import EmptyState from '../../shared/EmptyState'
import Spinner from '../../shared/Spinner'
import FilingList from '../../shared/FilingList'
import ProxyDocument from './ProxyDocument'
import type { DocSelection } from '../../hooks/useDocSelection'
import type { ProxyFiling } from '../../services/types/ProxyTypes'

interface ProxiesViewProps {
  tckr: string
  selection: DocSelection
  filings: ProxyFiling[]
  loading: boolean
  error: string | null
  onRetry: () => void
  fetching: boolean
}

function ProxiesView({ tckr, selection, filings, loading, error, onRetry, fetching }: ProxiesViewProps) {
  if (loading && filings.length === 0) {
    return <div className="h-64 animate-pulse rounded-2xl bg-secondary-ice" />
  }
  if (error) {
    return (
      <EmptyState
        title="Couldn't load proxy statements"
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
        title="No proxy statements yet"
        description="Fetch filings to see them here."
        action={fetching && <span className="flex items-center gap-2 text-sm text-slate-500"><Spinner /> Fetching filings…</span>}
      />
    )
  }

  const selected = filings.find((f) => f.id === selection.selectedId)
  if (selected) return <ProxyDocument tckr={tckr} filing={selected} selection={selection} />
  return <FilingList filings={filings} onSelect={selection.open} />
}

export default ProxiesView
