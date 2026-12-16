import { useMemo, useState } from 'react'
import Button from '../../../../shared/Button'
import StatementTable from '../../StatementTable'
import FormulaEditor from './FormulaEditor'
import MetricActions from './MetricActions'
import { evaluateMetrics } from './evaluateMetrics'
import type { MergedStatements } from './mergedStatements'
import type { useFormulas } from '../../../../hooks/useFormulas'
import type { Formula, FormulaBody } from '../../../../services/types/FormulasTypes'

interface CustomMetricsProps {
  formulas: ReturnType<typeof useFormulas>
  statements: MergedStatements
}

// 'new' is the editor for a new metric; a Formula is the editor for that one.
type Editing = 'new' | Formula | null

function CustomMetrics({ formulas: saved, statements }: CustomMetricsProps) {
  const { formulas, error, save, remove } = saved
  const [editing, setEditing] = useState<Editing>(null)
  const metrics = useMemo(() => evaluateMetrics(statements, formulas), [statements, formulas])

  async function saveMetric(body: FormulaBody) {
    await save(body, editing && editing !== 'new' ? editing.id : undefined)
    setEditing(null)
  }

  const editor = editing && (
    <FormulaEditor
      key={editing === 'new' ? 'new' : editing.id}
      statements={statements}
      initial={editing === 'new' ? undefined : editing}
      onSave={saveMetric}
      onCancel={() => setEditing(null)}
    />
  )

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Custom metrics</h2>
        {!editing && <Button onClick={() => setEditing('new')} variant="ghost" size="sm">Add metric</Button>}
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {!metrics && editing === 'new' && editor}
      {metrics && (
        <div className="mt-4">
          <StatementTable
            statement={metrics}
            topRow={editing === 'new' && editor}
            replaceRow={(i) => editing !== 'new' && editing?.id === formulas[i].id && editor}
            rowActions={(i) => <MetricActions onEdit={() => setEditing(formulas[i])} onDelete={() => remove(formulas[i].id)} />}
          />
        </div>
      )}
    </div>
  )
}

export default CustomMetrics
