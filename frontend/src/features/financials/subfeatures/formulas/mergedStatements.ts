import { mergeAnnual } from '../../mergeAnnual'
import { mergeQuarterly } from '../../mergeQuarterly'
import { STATEMENTS } from '../../../../constants/statements'
import type { FilingStatements, Statement, StatementKey } from '../../../../services/types/FinancialsTypes'

export type MergedStatements = Partial<Record<StatementKey, Statement>>

// All three statements merged across filings, the way the Yearly or Quarterly tab shows them.
export function mergedStatements(filings: FilingStatements[], mode: 'annual' | 'quarterly', annualForm = '10-K'): MergedStatements {
  const result: MergedStatements = {}
  for (const { value } of STATEMENTS) {
    const statement = mode === 'annual' ? mergeAnnual(filings, value, annualForm) : mergeQuarterly(filings, value)
    if (statement) result[value] = statement
  }
  return result
}
