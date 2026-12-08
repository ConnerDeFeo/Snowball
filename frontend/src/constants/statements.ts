import type { StatementKey } from '../services/types/FinancialsTypes'

export const STATEMENTS: { value: StatementKey; label: string }[] = [
  { value: 'income', label: 'Income statement' },
  { value: 'balance', label: 'Balance sheet' },
  { value: 'cashflow', label: 'Cash flow' },
]

// Period columns are named by end date, e.g. "2024-09-28 (FY)". Every other
// column the backend may have stored (dimension_*, parent_*, ...) is a word.
export const PERIOD_COLUMN = /^\d{4}-\d{2}-\d{2}/

export type FinancialsMode = 'single' | 'annual' | 'quarterly'

export const FINANCIALS_MODES: { value: FinancialsMode; label: string }[] = [
  { value: 'annual', label: 'Yearly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'single', label: 'Single filing' },
]

// Suffixes on period columns that cover a span of time (balance dates have none).
export const FY_COLUMN = /\(FY\)$/
export const QUARTER_COLUMN = /\(Q([1-4])\)$/
export const YTD_COLUMN = /\(YTD\)$/

// How far apart two consecutive quarter ends can be. Wide enough for 12- and 16-week quarters.
export const QUARTER_GAP_DAYS = { min: 75, max: 120 }

// A figure inside a row label: "$5", "145,175", or a number mentioned with "shares".
export const LABEL_FIGURE = /\$\s?\d|\d{1,3}(,\d{3})+|\d.*\bshares\b|\bshares\b.*\d/i
export const LABEL_BRACKET = /\s*\(([^()]*)\)/g
export const LABEL_CLAUSE_BREAK = /[,;] /

// USD values are shown in millions, like most 10-Ks.
export const USD_DIVISOR = 1_000_000
