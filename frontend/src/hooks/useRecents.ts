import { useCallback, useEffect, useState } from 'react'
import * as CompanyService from '../services/CompanyService'
import { ApiError } from '../services/API'
import { JAPAN_RECENTS_KEY, RECENTS_KEY } from '../constants/storageKeys'
import { DEFAULT_MARKET } from '../constants/markets'
import type { Market } from '../constants/markets'
import type { RecentCompany } from '../services/CompanyService'

const MAX_RECENTS = 8
const LOCAL_KEYS: Record<Market, string> = { us: RECENTS_KEY, jp: JAPAN_RECENTS_KEY }

function readLocalRecents(market: Market = DEFAULT_MARKET): RecentCompany[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEYS[market])
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeLocalRecents(market: Market, recents: RecentCompany[]) {
  localStorage.setItem(LOCAL_KEYS[market], JSON.stringify(recents.slice(0, MAX_RECENTS)))
}

// The company opened most recently in this browser, if any.
export function lastCompany(): RecentCompany | undefined {
  return readLocalRecents()[0]
}

export function recordRecent(ticker: string, market: Market = DEFAULT_MARKET) {
  const existing = readLocalRecents(market).filter((r) => r.ticker !== ticker)
  writeLocalRecents(market, [{ ticker }, ...existing])
}

export function useRecents(market: Market = DEFAULT_MARKET) {
  const [recents, setRecents] = useState<RecentCompany[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const companies = await CompanyService.getCompanies()
      setRecents(companies)
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setRecents(readLocalRecents())
      } else {
        setRecents(readLocalRecents())
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetches the recents list on mount
    if (market === 'us') refresh()
  }, [market, refresh])

  // Japan has no backend list; its recents live in this browser only.
  if (market === 'jp') return { recents: readLocalRecents(market), loading: false }

  return { recents, loading }
}
