export const MARKETS = [
  { value: 'us', label: 'USA', path: '/company', searchLabel: 'Ticker', searchPrompt: 'Enter a ticker' },
  { value: 'jp', label: 'Japan', path: '/japan', searchLabel: 'Code (e.g. 7203)', searchPrompt: 'Enter a securities code' },
] as const

export type Market = (typeof MARKETS)[number]['value']

export const DEFAULT_MARKET: Market = 'us'

export function marketInfo(market: Market) {
  return MARKETS.find((m) => m.value === market) ?? MARKETS[0]
}
