import Select from '../../shared/Select'
import Tabs from '../../shared/Tabs'
import { filingId } from './filingId'
import { STATEMENTS, type FinancialsMode } from '../../constants/statements'
import type { useFinancialsSelection } from '../../hooks/useFinancialsSelection'
import type { FilingStatements } from '../../services/types/FinancialsTypes'

interface StatementControlsProps {
  modes: readonly { value: FinancialsMode; label: string }[]
  selection: ReturnType<typeof useFinancialsSelection>
  filings: FilingStatements[]
  filing: FilingStatements
}

function filingLabel(f: FilingStatements): string {
  return f.quarter ? `${f.form} ${f.year} ${f.quarter}` : `${f.form} ${f.year}`
}

// Mode tabs, statement tabs and (single mode) the filing picker.
function StatementControls({ modes, selection, filings, filing }: StatementControlsProps) {
  const { setSelectedId, statementKey, setStatementKey, mode, setMode } = selection

  return (
    <>
      <div className="mb-4 flex justify-center">
        <Tabs options={modes} value={mode} onChange={setMode} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs options={STATEMENTS} value={statementKey} onChange={setStatementKey} />
        {mode === 'single' && (
          <div className="w-56">
            <Select
              value={filingId(filing)}
              onChange={setSelectedId}
              options={filings.map((f) => ({ value: filingId(f), label: filingLabel(f) }))}
            />
          </div>
        )}
      </div>
    </>
  )
}

export default StatementControls
