import { get } from './API'
import type { FilingStatements } from './types/FinancialsTypes'

export function getFinancials(tckr: string): Promise<FilingStatements[]> {
  return get<FilingStatements[]>(`/financials/${tckr}`)
}
