import { get } from './API'

export interface Coverage {
  years_loaded: number[]
  no_earlier: boolean
}

export function getCoverage(tckr: string): Promise<Coverage> {
  return get<Coverage>(`/companies/${tckr}/coverage`)
}
