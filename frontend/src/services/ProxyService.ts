import { get } from './API'
import type { ProxyFiling } from './types/ProxyTypes'

export function getProxies(tckr: string): Promise<ProxyFiling[]> {
  return get<ProxyFiling[]>(`/proxies/${tckr}`)
}
