import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { DEFAULT_MARKET, MARKETS } from '../constants/markets'
import { MARKET_KEY } from '../constants/storageKeys'
import type { Market } from '../constants/markets'

// A company page's URL names its market; elsewhere the last choice applies.
export function useMarket() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const fromPath = MARKETS.find((m) => pathname.startsWith(`${m.path}/`))?.value
  const stored = localStorage.getItem(MARKET_KEY)
  const market: Market = fromPath ?? MARKETS.find((m) => m.value === stored)?.value ?? DEFAULT_MARKET

  useEffect(() => {
    if (fromPath) localStorage.setItem(MARKET_KEY, fromPath)
  }, [fromPath])

  // Always lands on Home: a ticker doesn't carry across markets, and the
  // navigation re-renders everything that reads the market.
  function setMarket(next: Market) {
    if (next === market) return
    localStorage.setItem(MARKET_KEY, next)
    navigate('/', { replace: pathname === '/' })
  }

  return { market, setMarket }
}
