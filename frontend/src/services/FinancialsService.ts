import { get } from './API'
import { FINANCIALS_PATH, JAPAN_FINANCIALS_PATH } from '../constants/statements'
import type { FilingStatements } from './types/FinancialsTypes'

function getFinancials(tckr: string, basePath: string): Promise<FilingStatements[]> {
  return get<FilingStatements[]>(`${basePath}/${tckr}`)
}

export const getUsFinancials = (tckr: string) => getFinancials(tckr, FINANCIALS_PATH)
export const getJapanFinancials = (code: string) => getFinancials(code, JAPAN_FINANCIALS_PATH)
