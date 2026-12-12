import { DEFAULT_CURRENCY, MONEY_UNITS, STATEMENTS } from '../../constants/statements'
import type { MergedStatements } from './subfeatures/formulas/mergedStatements'
import type { StatementRow } from '../../services/types/FinancialsTypes'

// The currency ('usd' or 'jpy') the rows are reported in; metric units like 'jpy-metric' count too.
export function currencyOf(rows: StatementRow[]): string {
  const units = rows.map((r) => (r.unit ?? '').toLowerCase().replace('-metric', ''))
  return units.find((u) => MONEY_UNITS.includes(u)) ?? DEFAULT_CURRENCY
}

export function statementsCurrency(statements: MergedStatements): string {
  return currencyOf(STATEMENTS.flatMap((s) => statements[s.value]?.rows ?? []))
}
