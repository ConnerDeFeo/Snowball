import { useMemo, useState } from 'react'
import Button from '../../../../shared/Button'
import StatementTable from '../../StatementTable'
import FormulaEditor from './FormulaEditor'
import { evaluateMetrics } from './evaluateMetrics'
import { mergedStatements } from './mergedStatements'
import type { useFormulas } from '../../../../hooks/useFormulas'
import type { Formula, FormulaBody } from '../../../../services/types/FormulasTypes'
import type { FilingStatements } from '../../../../services/types/FinancialsTypes'

interface CustomMetricsProps {
  formulas: ReturnType<typeof useFormulas>
  filings: FilingStatements[]
  mode: 'annual' | 'quarterly'
}

// 'new' is the editor for a new metric; a Formula is the editor for that one.
type Editing = 'new' | Formula | null

function CustomMetrics({ formulas: saved, filings, mode }: CustomMetricsProps) {
  const { formulas, error, save, remove } = saved
  const [editing, setEditing] = useState<Editing>(null)
  const statements = useMemo(() => mergedStatements(filings, mode), [filings, mode])
  const metrics = useMemo(() => evaluateMetrics(statements, formulas), [statements, formulas])

  async function saveMetric(body: FormulaBody) {
    await save(body, editing && editing !== 'new' ? editing.id : undefined)
    setEditing(null)
  }

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Custom metrics</h2>
        {!editing && <Button onClick={() => setEditing('new')} variant="ghost" size="sm">Add metric</Button>}
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {editing && (
        <FormulaEditor
          key={editing === 'new' ? 'new' : editing.id}
          statements={statements}
          initial={editing === 'new' ? undefined : editing}
          onSave={saveMetric}
          onCancel={() => setEditing(null)}
        />
      )}
      {formulas.length > 0 && (
        <ul className="mt-3 space-y-1">
          {formulas.map((formula) => (
            <li key={formula.id} className="flex items-center gap-3 text-sm text-slate-700">
              <span className="font-semibold">{formula.name}</span>
              <span className="text-slate-400">{formula.expression}</span>
              <Button onClick={() => setEditing(formula)} variant="subtle" size="xs">Edit</Button>
              <Button onClick={() => remove(formula.id)} variant="subtle" size="xs">Delete</Button>
            </li>
          ))}
        </ul>
      )}
      {metrics && (
        <div className="mt-4">
          <StatementTable statement={metrics} />
        </div>
      )}
    </div>
  )
}

export default CustomMetrics
