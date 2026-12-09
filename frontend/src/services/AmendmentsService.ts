import { get } from './API'
import type { AmendmentBody, AmendmentFiling } from './types/AmendmentsTypes'

export function getAmendments(tckr: string): Promise<AmendmentFiling[]> {
  return get<AmendmentFiling[]>(`/amendments/${tckr}`)
}

export function getAmendment(tckr: string, id: string): Promise<AmendmentBody> {
  return get<AmendmentBody>(`/amendments/${tckr}/${encodeURIComponent(id)}`)
}
