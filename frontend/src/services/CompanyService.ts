import { get } from './API'

export interface RecentCompany {
  ticker: string
}

export interface Coverage {
  years_loaded: number[]
  no_earlier: boolean
}

export function getCompanies(): Promise<RecentCompany[]> {
  return get<RecentCompany[]>('/companies')
}

export function getCoverage(tckr: string): Promise<Coverage> {
  return get<Coverage>(`/companies/${tckr}/coverage`)
}
