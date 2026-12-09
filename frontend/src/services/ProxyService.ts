import { get } from './API'
import type { ProxyBody, ProxyFiling } from './types/ProxyTypes'

export function getProxies(tckr: string): Promise<ProxyFiling[]> {
  return get<ProxyFiling[]>(`/proxies/${tckr}`)
}

export function getProxy(tckr: string, id: string): Promise<ProxyBody> {
  return get<ProxyBody>(`/proxies/${tckr}/${encodeURIComponent(id)}`)
}
