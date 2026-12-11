import { useCallback } from 'react'
import { useCoverage } from './useCoverage'
import { useTickerData } from './useTickerData'
import { getUsFinancials } from '../services/FinancialsService'
import { getProxies } from '../services/ProxyService'
import { getEvents } from '../services/EventsService'
import { getInsiders } from '../services/InsidersService'
import { getAmendments } from '../services/AmendmentsService'

// Everything a company page reads that a filings download can change.
export function useCompanyData(tckr: string) {
  const coverage = useCoverage(tckr)
  const financials = useTickerData(tckr, getUsFinancials, 'Failed to load financial statements')
  const proxies = useTickerData(tckr, getProxies, 'Failed to load proxy statements')
  const events = useTickerData(tckr, getEvents, 'Failed to load events')
  const insiders = useTickerData(tckr, getInsiders, 'Failed to load insider filings')
  const amendments = useTickerData(tckr, getAmendments, 'Failed to load amendments')

  const { refresh: refreshCoverage } = coverage
  const { refresh: refreshFinancials } = financials
  const { refresh: refreshProxies } = proxies
  const { refresh: refreshEvents } = events
  const { refresh: refreshInsiders } = insiders
  const { refresh: refreshAmendments } = amendments
  const refreshAll = useCallback(() => {
    refreshCoverage()
    refreshFinancials()
    refreshProxies()
    refreshEvents()
    refreshInsiders()
    refreshAmendments()
  }, [refreshCoverage, refreshFinancials, refreshProxies, refreshEvents, refreshInsiders, refreshAmendments])

  return { coverage, financials, proxies, events, insiders, amendments, refreshAll }
}
