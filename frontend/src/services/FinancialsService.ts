import { get } from './API'
import type { FilingStatements } from './types/FinancialsTypes'

export function getFinancials(tckr: string, basePath: string): Promise<FilingStatements[]> {
  return get<FilingStatements[]>(`${basePath}/${tckr}`)
}
