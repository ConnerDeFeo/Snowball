import { mergeByDate } from './mergeByDate'
import { FY_COLUMN } from '../../constants/statements'
import type { FilingStatements, Statement, StatementKey } from '../../services/types/FinancialsTypes'

// One column per fiscal year, from every 10-K.
export function mergeAnnual(filings: FilingStatements[], statementKey: StatementKey): Statement | undefined {
  const annual = filings.filter((f) => f.form === '10-K')
  return mergeByDate(annual, statementKey, (column) => statementKey === 'balance' || FY_COLUMN.test(column))
}
