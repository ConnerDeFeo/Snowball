import { get, post, patch, del } from './API'
import type { Formula, FormulaBody } from './types/FormulasTypes'

export function getFormulas(tckr: string): Promise<Formula[]> {
  return get<Formula[]>(`/formulas/${tckr}`)
}

export function createFormula(tckr: string, body: FormulaBody): Promise<{ id: string }> {
  return post<{ id: string }>(`/formulas/${tckr}`, body)
}

export function updateFormula(tckr: string, id: string, body: FormulaBody): Promise<{ status: string }> {
  return patch<{ status: string }>(`/formulas/${tckr}/${id}`, body)
}

export function deleteFormula(tckr: string, id: string): Promise<{ status: string }> {
  return del<{ status: string }>(`/formulas/${tckr}/${id}`)
}
