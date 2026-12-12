import type { FormulaFormat } from '../services/types/FormulasTypes'

// The 'usd' format means "money" and is stored that way; its label names the company's currency.
export function formulaFormats(currencyName: string): { value: FormulaFormat; label: string }[] {
  return [
    { value: 'ratio', label: 'Number' },
    { value: 'percent', label: 'Percent' },
    { value: 'usd', label: `${currencyName} (Millions)` },
  ]
}

// Suggestions start once this much of a row name is typed, and the list is capped.
export const MIN_QUERY_LENGTH = 2
export const MAX_SUGGESTIONS = 8

// One piece of a formula: a number, a [row name], or one of + - * / ( ).
export const FORMULA_TOKEN = /\s*(?:(\d+\.?\d*|\.\d+)|\[([^\]]+)\]|([-+*/()]))/y
