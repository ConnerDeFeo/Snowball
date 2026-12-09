import type { FormulaFormat } from '../services/types/FormulasTypes'

export const FORMULA_FORMATS: { value: FormulaFormat; label: string }[] = [
  { value: 'ratio', label: 'Number (e.g. 1.25)' },
  { value: 'percent', label: 'Percent (e.g. 45.2%)' },
  { value: 'usd', label: 'Dollars (millions)' },
]

// One piece of a formula: a number, a [row name], or one of + - * / ( ).
export const FORMULA_TOKEN = /\s*(?:(\d+\.?\d*|\.\d+)|\[([^\]]+)\]|([-+*/()]))/y
