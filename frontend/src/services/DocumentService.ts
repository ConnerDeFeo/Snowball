import { stream } from './API'
import type { DocumentsFrame } from './types/DocumentsTypes'

// No year loads the default window (also picks up new filings); a year loads just that filing year.
export function streamDocuments(
  tckr: string,
  year: number | undefined,
  onFrame: (frame: DocumentsFrame) => void,
  signal?: AbortSignal,
): Promise<void> {
  return stream(`/documents/${tckr}${year ? `?year=${year}` : ''}`, {
    method: 'GET',
    signal,
    onFrame: (frame) => onFrame(frame as DocumentsFrame),
  })
}
