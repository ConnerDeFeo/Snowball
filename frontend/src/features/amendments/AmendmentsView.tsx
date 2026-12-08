import { useState } from 'react'
import EmptyState from '../../shared/EmptyState'
import Spinner from '../../shared/Spinner'
import AmendmentList from './AmendmentList'
import AmendmentDocument from './AmendmentDocument'
import type { AmendmentFiling } from '../../services/types/AmendmentsTypes'

interface AmendmentsViewProps {
  tckr: string
  filings: AmendmentFiling[]
  loading: boolean
  error: string | null
  onRetry: () => void
  fetching: boolean
}

function AmendmentsView({ tckr, filings, loading, error, onRetry, fetching }: AmendmentsViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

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
        description="No 10-K/A or 10-Q/A filings in this range."
        action={fetching && <span className="flex items-center gap-2 text-sm text-slate-500"><Spinner /> Fetching filings…</span>}
      />
    )
  }

  const selected = filings.find((f) => f.id === selectedId) ?? filings[0]

  return (
    <div className="grid gap-4 md:grid-cols-[12rem_minmax(0,1fr)]">
      <AmendmentList filings={filings} selectedId={selected.id} onSelect={setSelectedId} />
      <AmendmentDocument tckr={tckr} id={selected.id} />
    </div>
  )
}

export default AmendmentsView
