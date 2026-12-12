import { useMemo } from 'react'
import EmptyState from '../../shared/EmptyState'
import RetryButton from '../../shared/RetryButton'
import Spinner from '../../shared/Spinner'
import StatementControls from '../financials/StatementControls'
import StatementTable from '../financials/StatementTable'
import { findFiling } from '../financials/filingId'
import CustomMetrics from '../financials/subfeatures/formulas/CustomMetrics'
import { mergedStatements } from '../financials/subfeatures/formulas/mergedStatements'
import { JAPAN_ANNUAL_FORM, JAPAN_FINANCIALS_MODES } from '../../constants/statements'
import type { useFinancialsSelection } from '../../hooks/useFinancialsSelection'
import type { useFormulas } from '../../hooks/useFormulas'
import type { TickerData } from '../../hooks/useTickerData'
import type { FilingStatements } from '../../services/types/FinancialsTypes'

interface JapanFinancialsViewProps {
  list: TickerData<FilingStatements>
  selection: ReturnType<typeof useFinancialsSelection>
  formulas: ReturnType<typeof useFormulas>
}

// Yearly and single-report statements for a Japanese company.
function JapanFinancialsView({ list, selection, formulas }: JapanFinancialsViewProps) {
  const { selectedId, statementKey, mode } = selection
  const { data: filings, loading, error, refresh } = list
  // Shared by the table and the custom metrics, so filings are only merged when they or the mode change.
  const merged = useMemo(() => (mode === 'single' ? undefined : mergedStatements(filings, 'annual', JAPAN_ANNUAL_FORM)), [filings, mode])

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
  const statement = merged ? merged[statementKey] : filing.statements[statementKey]

  return (
    <>
      <StatementControls modes={JAPAN_FINANCIALS_MODES} selection={selection} filings={filings} filing={filing} />
      <div className="mt-4">
        {statement ? <StatementTable statement={statement} /> : <p className="text-sm text-slate-500">No data.</p>}
      </div>
      {merged && <CustomMetrics formulas={formulas} statements={merged} />}
    </>
  )
}

export default JapanFinancialsView
