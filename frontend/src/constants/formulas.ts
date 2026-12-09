import type { FormulaFormat } from '../services/types/FormulasTypes'

export const FORMULA_FORMATS: { value: FormulaFormat; label: string }[] = [
  { value: 'ratio', label: 'Number' },
  { value: 'percent', label: 'Percent' },
  { value: 'usd', label: 'Dollars (Millions)' },
]

// Suggestions start once this much of a row name is typed, and the list is capped.
export const MIN_QUERY_LENGTH = 2
export const MAX_SUGGESTIONS = 8

// One piece of a formula: a number, a [row name], or one of + - * / ( ).
export const FORMULA_TOKEN = /\s*(?:(\d+\.?\d*|\.\d+)|\[([^\]]+)\]|([-+*/()]))/y
