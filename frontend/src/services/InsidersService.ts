import { get } from './API'
import type { InsiderFiling } from './types/InsidersTypes'

export function getInsiders(tckr: string): Promise<InsiderFiling[]> {
  return get<InsiderFiling[]>(`/insiders/${tckr}`)
}
