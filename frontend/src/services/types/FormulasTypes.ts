import type { StatementKey } from './FinancialsTypes'

export type FormulaFormat = 'usd' | 'percent' | 'ratio'

// Where a bracketed name in a formula points. The concept keeps it working when a
// company renames a line; the label is the fallback.
export interface RowRef {
  statement: StatementKey
  concept: string | null
  member: string | null
  label: string
}

export interface FormulaBody {
  name: string
  expression: string
  format: FormulaFormat
  refs: Record<string, RowRef>
}

export interface Formula extends FormulaBody {
  id: string
}
