import EmptyState from '../../shared/EmptyState'
import RetryButton from '../../shared/RetryButton'
import Spinner from '../../shared/Spinner'
import StatementControls from '../financials/StatementControls'
import StatementTable from '../financials/StatementTable'
import { findFiling } from '../financials/filingId'
import { mergeAnnual } from '../financials/mergeAnnual'
import { JAPAN_ANNUAL_FORM, JAPAN_FINANCIALS_MODES } from '../../constants/statements'
import type { useFinancialsSelection } from '../../hooks/useFinancialsSelection'
import type { TickerData } from '../../hooks/useTickerData'
import type { FilingStatements } from '../../services/types/FinancialsTypes'

interface JapanFinancialsViewProps {
  list: TickerData<FilingStatements>
  selection: ReturnType<typeof useFinancialsSelection>
}

// Yearly and single-report statements for a Japanese company.
function JapanFinancialsView({ list, selection }: JapanFinancialsViewProps) {
  const { selectedId, statementKey, mode } = selection
  const { data: filings, loading, error, refresh } = list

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
        action={<RetryButton onClick={refresh} />}
      />
    )
  }

  const filing = findFiling(filings, selectedId)
  const statement =
    mode === 'single' ? filing.statements[statementKey] : mergeAnnual(filings, statementKey, JAPAN_ANNUAL_FORM)

  return (
    <>
      <StatementControls modes={JAPAN_FINANCIALS_MODES} selection={selection} filings={filings} filing={filing} />
      <div className="mt-4">
        {statement ? <StatementTable statement={statement} /> : <p className="text-sm text-slate-500">No data.</p>}
      </div>
    </>
  )
}

export default JapanFinancialsView
