import { useState } from 'react'
import Button from '../../../../shared/Button'
import Select from '../../../../shared/Select'
import TextInput from '../../../../shared/TextInput'
import FormulaInput from './FormulaInput'
import { parseFormula } from './parseFormula'
import { resolveRefs } from './resolveRefs'
import { statementsCurrency } from '../../currencyOf'
import { formulaFormats } from '../../../../constants/formulas'
import { CURRENCY_NAMES } from '../../../../constants/statements'
import type { MergedStatements } from './mergedStatements'
import type { Formula, FormulaBody, FormulaFormat, RowRef } from '../../../../services/types/FormulasTypes'

interface FormulaEditorProps {
  statements: MergedStatements
  initial?: Formula
  onSave: (body: FormulaBody) => Promise<void>
  onCancel: () => void
}

function FormulaEditor({ statements, initial, onSave, onCancel }: FormulaEditorProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [expression, setExpression] = useState(initial?.expression ?? '')
  const [format, setFormat] = useState<FormulaFormat>(initial?.format ?? 'ratio')
  const [picked, setPicked] = useState<Record<string, RowRef>>(initial?.refs ?? {})
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Remembers which row a picked name meant, since statements can share labels.
  function rememberRow(name: string, ref: RowRef) {
    setPicked((refs) => ({ ...refs, [name]: ref }))
  }

  async function save() {
    if (!name.trim()) return setError('Give the metric a name')
    const parsed = parseFormula(expression)
    if ('error' in parsed) return setError(parsed.error)
    const resolved = resolveRefs(parsed.names, picked, statements)
    if ('error' in resolved) return setError(resolved.error)
    setSaving(true)
    try {
      await onSave({ name: name.trim(), expression, format, refs: resolved.refs })
    } catch {
      setError('Failed to save the metric')
      setSaving(false)
    }
  }

  return (
    <div className="mt-3 space-y-3">
      <TextInput value={name} onChange={setName} placeholder="Name, e.g. Gross margin" />
      <div className="flex gap-3">
        <div className="min-w-0 flex-1">
          <FormulaInput value={expression} onChange={setExpression} onPick={rememberRow} statements={statements} />
        </div>
        <div className="w-44 shrink-0">
          <Select value={format} onChange={(v) => setFormat(v as FormulaFormat)} options={formulaFormats(CURRENCY_NAMES[statementsCurrency(statements)])} />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {/* preventDefault stops the suggestions closing, which would move these mid-click. */}
      <div className="flex gap-2" onMouseDown={(e) => e.preventDefault()}>
        <Button onClick={save} disabled={saving} size="sm">Save</Button>
        <Button onClick={onCancel} variant="ghost" size="sm">Cancel</Button>
      </div>
    </div>
  )
}

export default FormulaEditor
