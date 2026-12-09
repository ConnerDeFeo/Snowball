import { useState } from 'react'
import Button from '../../../../shared/Button'
import Select from '../../../../shared/Select'
import TextInput from '../../../../shared/TextInput'
import RowPicker from './RowPicker'
import { parseFormula } from './parseFormula'
import { resolveRefs } from './resolveRefs'
import { FORMULA_FORMATS } from '../../../../constants/formulas'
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

  function addRow(ref: RowRef) {
    setExpression((text) => `${text}${text && !text.endsWith(' ') ? ' ' : ''}[${ref.label}]`)
    setPicked((refs) => ({ ...refs, [ref.label]: ref }))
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
    <div className="mt-3 space-y-3 rounded-2xl border border-secondary-ice p-4">
      <TextInput value={name} onChange={setName} placeholder="Name, e.g. Gross margin" />
      <TextInput value={expression} onChange={setExpression} placeholder="Formula, e.g. [Gross profit] / [Revenue]" />
      <div className="flex flex-wrap gap-3">
        <div className="min-w-64 flex-1">
          <RowPicker statements={statements} onPick={addRow} />
        </div>
        <div className="w-56">
          <Select value={format} onChange={(v) => setFormat(v as FormulaFormat)} options={FORMULA_FORMATS} />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <Button onClick={save} disabled={saving} size="sm">Save</Button>
        <Button onClick={onCancel} variant="ghost" size="sm">Cancel</Button>
      </div>
    </div>
  )
}

export default FormulaEditor
