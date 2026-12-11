import { mergeByDate } from './mergeByDate'
import { FY_COLUMN } from '../../constants/statements'
import type { FilingStatements, Statement, StatementKey } from '../../services/types/FinancialsTypes'

// One column per fiscal year, from every annual report (a 10-K unless told otherwise).
export function mergeAnnual(filings: FilingStatements[], statementKey: StatementKey, annualForm = '10-K'): Statement | undefined {
  const annual = filings.filter((f) => f.form === annualForm)
  return mergeByDate(annual, statementKey, (column) => statementKey === 'balance' || FY_COLUMN.test(column))
}
