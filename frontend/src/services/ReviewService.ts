import { stream } from './API'
import type { ReviewRequest, ReviewFrame } from './types/ReviewTypes'

export function streamReview(
  reviewPath: string,
  tckr: string,
  body: ReviewRequest,
  onFrame: (frame: ReviewFrame) => void,
  signal?: AbortSignal,
): Promise<void> {
  return stream(`${reviewPath}/${tckr}`, {
    method: 'POST',
    body,
    signal,
    onFrame: (frame) => onFrame(frame as ReviewFrame),
  })
}
