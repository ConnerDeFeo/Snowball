import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import AppShell from '../shared/layout/AppShell'
import ViewNav from '../features/sidebar/ViewNav'
import ChatView from '../features/company/subfeatures/chat/ChatView'
import JapanFinancialsView from '../features/japan/JapanFinancialsView'
import { JAPAN_VIEWS } from '../constants/companyViews'
import { JAPAN_REVIEW_PATH } from '../constants/chat'
import { getJapanFinancials } from '../services/FinancialsService'
import { useCompanyView } from '../hooks/useCompanyView'
import { useScrollMemory } from '../hooks/useScrollMemory'
import { useChatPanel } from '../hooks/useChatPanel'
import { useTickerData } from '../hooks/useTickerData'
import { useFinancialsSelection } from '../hooks/useFinancialsSelection'
import { useFormulas } from '../hooks/useFormulas'
import { recordRecent } from '../hooks/useRecents'

// A Japanese company: chat and financials only, both from EDINET filings.
function Japan() {
  const { code = '' } = useParams<{ code: string }>()
  const { view, setView } = useCompanyView(JAPAN_VIEWS)
  const scrollMemory = useScrollMemory()
  const chatPanel = useChatPanel({ tckr: code, view, setView, reviewPath: JAPAN_REVIEW_PATH })
  const financialsSelection = useFinancialsSelection()
  const financials = useTickerData(code, getJapanFinancials, 'Failed to load financial statements')
  const formulas = useFormulas(code)

  useEffect(() => {
    if (code) recordRecent(code, 'jp')
  }, [code])

  const controls = (
    <section className="flex flex-col gap-3 pr-4">
      <h1 className="text-2xl font-bold text-slate-800">{code}</h1>
      <ViewNav views={JAPAN_VIEWS} value={view} onChange={setView} />
    </section>
  )

  return (
    <AppShell controls={controls}>
      {view === 'chat' && <ChatView panel={chatPanel} />}
      {view === 'financials' && (
        <div {...scrollMemory} className="h-full overflow-y-auto p-6">
          <JapanFinancialsView list={financials} selection={financialsSelection} formulas={formulas} />
        </div>
      )}
    </AppShell>
  )
}

export default Japan
