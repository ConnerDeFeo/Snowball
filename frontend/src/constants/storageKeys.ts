export const RECENTS_KEY = 'snowball:recents'
export const CHAT_MODEL_KEY = 'snowball:chat-model'
export const CHAT_EFFORT_KEY = 'snowball:chat-effort'
export const MARKET_KEY = 'snowball:market'
export const JAPAN_RECENTS_KEY = 'snowball:japan-recents'
export function reviewSessionKey(reviewPath: string, tckr: string): string {
  return `snowball:review-session:${reviewPath}:${tckr}`
}
