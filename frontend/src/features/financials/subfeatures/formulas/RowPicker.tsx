import Select from '../../../../shared/Select'
import { STATEMENTS } from '../../../../constants/statements'
import type { MergedStatements } from './mergedStatements'
import type { RowRef } from '../../../../services/types/FormulasTypes'

interface RowPickerProps {
  statements: MergedStatements
  onPick: (ref: RowRef) => void
}

const NONE = ''

// A list of every row in the three statements. Picking one adds it to the formula.
function RowPicker({ statements, onPick }: RowPickerProps) {
  const refs = new Map<string, RowRef>()
  const options = [{ value: NONE, label: 'Add a row to the formula…' }]
  for (const { value: statement, label } of STATEMENTS) {
    statements[statement]?.rows.forEach((row, i) => {
      if (row.abstract) return
      const key = `${statement}|${i}`
      const member = row.member ?? null
      refs.set(key, { statement, concept: row.concept ?? null, member, label: row.label })
      options.push({ value: key, label: `${label} · ${row.label}${member ? ` (${member})` : ''}` })
    })
  }

  return (
    <Select
      value={NONE}
      onChange={(key) => {
        const ref = refs.get(key)
        if (ref) onPick(ref)
      }}
      options={options}
    />
  )
}

export default RowPicker
