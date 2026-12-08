import { get } from './API'
import type { YearRange } from '../constants/yearRange'
import type { AmendmentBody, AmendmentFiling } from './types/AmendmentsTypes'

export function getAmendments(tckr: string, range: YearRange): Promise<AmendmentFiling[]> {
  return get<AmendmentFiling[]>(`/amendments/${tckr}?start_year=${range.start}&end_year=${range.end}`)
}

export function getAmendment(tckr: string, id: string): Promise<AmendmentBody> {
  return get<AmendmentBody>(`/amendments/${tckr}/${encodeURIComponent(id)}`)
}
