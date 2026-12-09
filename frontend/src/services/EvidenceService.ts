import { get, stream } from './API'
import type { EvidenceCategory, EvidenceRunFrame } from './types/EvidenceTypes'

// Narrows a read or run to one category and/or one question. Empty = whole checklist.
export interface EvidenceScope {
  categoryId?: string
  questionId?: string
}

function query(scope: EvidenceScope): string {
  const params = new URLSearchParams()
  if (scope.categoryId) params.set('category_id', scope.categoryId)
  if (scope.questionId) params.set('question_id', scope.questionId)
  return params.toString()
}

export function getEvidence(tckr: string, scope: EvidenceScope = {}): Promise<EvidenceCategory[]> {
  return get<EvidenceCategory[]>(`/evidence/${tckr}?${query(scope)}`)
}

// The run downloads any filing years its questions need that aren't loaded yet (docs_* frames).
export function streamEvidenceRun(
  tckr: string,
  scope: EvidenceScope,
  onFrame: (frame: EvidenceRunFrame) => void,
  signal?: AbortSignal,
): Promise<void> {
  return stream(`/evidence/run/${tckr}?${query(scope)}`, {
    method: 'GET',
    signal,
    onFrame: (frame) => onFrame(frame as EvidenceRunFrame),
  })
}
