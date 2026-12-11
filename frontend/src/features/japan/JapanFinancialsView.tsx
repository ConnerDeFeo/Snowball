import type { useFinancialsSelection } from '../../hooks/useFinancialsSelection'
import EmptyState from '../../shared/EmptyState'
import Select from '../../shared/Select'
import Spinner from '../../shared/Spinner'
import Tabs from '../../shared/Tabs'
import StatementTable from '../financials/StatementTable'
import { mergeAnnual } from '../financials/mergeAnnual'
import { JAPAN_ANNUAL_FORM, JAPAN_FINANCIALS_MODES, STATEMENTS } from '../../constants/statements'
import type { FilingStatements } from '../../services/types/FinancialsTypes'

interface JapanFinancialsViewProps {
  filings: FilingStatements[]
  loading: boolean
  error: string | null
  onRetry: () => void
  selection: ReturnType<typeof useFinancialsSelection>
}

const filingId = (f: FilingStatements) => `${f.form}-${f.year}`

// Yearly and single-report statements for a Japanese company.
function JapanFinancialsView({ filings, loading, error, onRetry, selection }: JapanFinancialsViewProps) {
  const { selectedId, setSelectedId, statementKey, setStatementKey, mode, setMode } = selection

  if (loading) {
    return (
      <p className="flex items-center justify-center gap-2 text-sm text-slate-500">
        <Spinner /> Fetching filings from EDINET…
      </p>
    )
  }
  if (error || filings.length === 0) {
    return (
      <EmptyState
        title="Couldn't load financial statements"
        description={error ?? 'No filings found.'}
        action={
          <button onClick={onRetry} className="text-sm font-semibold text-secondary-deep underline">
            Retry
          </button>
        }
      />
    )
  }

  const filing = filings.find((f) => filingId(f) === selectedId) ?? filings[0]
  const statement =
    mode === 'single' ? filing.statements[statementKey] : mergeAnnual(filings, statementKey, JAPAN_ANNUAL_FORM)

  return (
    <>
      <div className="mb-4 flex justify-center">
        <Tabs options={JAPAN_FINANCIALS_MODES} value={mode} onChange={setMode} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs options={STATEMENTS} value={statementKey} onChange={setStatementKey} />
        {mode === 'single' && (
          <div className="w-56">
            <Select
              value={filingId(filing)}
              onChange={setSelectedId}
              options={filings.map((f) => ({ value: filingId(f), label: `${f.form} ${f.year}` }))}
            />
          </div>
        )}
      </div>
      <div className="mt-4">
        {statement ? <StatementTable statement={statement} /> : <p className="text-sm text-slate-500">No data.</p>}
      </div>
    </>
  )
}

export default JapanFinancialsView
