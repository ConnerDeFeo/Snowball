import { useMemo } from 'react'
import LoadState from '../../shared/LoadState'
import StatementControls from './StatementControls'
import StatementTable from './StatementTable'
import CustomMetrics from './subfeatures/formulas/CustomMetrics'
import { mergedStatements } from './subfeatures/formulas/mergedStatements'
import { findFiling } from './filingId'
import { FINANCIALS_MODES, STATEMENTS } from '../../constants/statements'
import type { useFinancialsSelection } from '../../hooks/useFinancialsSelection'
import type { useFormulas } from '../../hooks/useFormulas'
import type { TickerData } from '../../hooks/useTickerData'
import type { FilingStatements } from '../../services/types/FinancialsTypes'

interface FinancialsViewProps {
  formulas: ReturnType<typeof useFormulas>
  list: TickerData<FilingStatements>
  fetching: boolean
  selection: ReturnType<typeof useFinancialsSelection>
}

function FinancialsView({ formulas, list, fetching, selection }: FinancialsViewProps) {
  const { selectedId, statementKey, mode } = selection
  const filings = list.data
  // Shared by the table and the custom metrics, so filings are only merged when they or the mode change.
  const merged = useMemo(() => (mode === 'single' ? undefined : mergedStatements(filings, mode)), [filings, mode])

  return (
    <LoadState list={list} fetching={fetching} errorTitle="Couldn't load financial statements" emptyTitle="No financial statements yet" emptyText="Fetch filings to see them here.">
      {() => {
        const filing = findFiling(filings, selectedId)
        const statement = merged ? merged[statementKey] : filing.statements[statementKey]
        return (
          <>
            <StatementControls modes={FINANCIALS_MODES} selection={selection} filings={filings} filing={filing} />
            <div className="mt-4">
              {statement ? (
                <StatementTable statement={statement} />
              ) : (
                <p className="text-sm text-slate-500">No {STATEMENTS.find((s) => s.value === statementKey)?.label.toLowerCase()} data.</p>
              )}
            </div>
            {merged && <CustomMetrics formulas={formulas} statements={merged} />}
          </>
        )
      }}
    </LoadState>
  )
}

export default FinancialsView
