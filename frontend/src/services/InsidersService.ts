import { get } from './API'
import type { InsiderBody, InsiderFiling } from './types/InsidersTypes'

export function getInsiders(tckr: string): Promise<InsiderFiling[]> {
  return get<InsiderFiling[]>(`/insiders/${tckr}`)
}

export function getInsiderDoc(tckr: string, id: string): Promise<InsiderBody> {
  return get<InsiderBody>(`/insiders/${tckr}/${encodeURIComponent(id)}`)
}
