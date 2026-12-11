import { useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import AppShell from '../shared/layout/AppShell'
import ViewNav from '../features/sidebar/ViewNav'
import ChatView from '../features/company/subfeatures/chat/ChatView'
import JapanFinancialsView from '../features/japan/JapanFinancialsView'
import { JAPAN_VIEWS } from '../constants/companyViews'
import { JAPAN_REVIEW_PATH } from '../constants/chat'
import { JAPAN_FINANCIALS_PATH } from '../constants/statements'
import { useCompanyView } from '../hooks/useCompanyView'
import { useSlashToChat } from '../hooks/useSlashToChat'
import { useScrollMemory } from '../hooks/useScrollMemory'
import { useChat } from '../hooks/useChat'
import { useChatModel } from '../hooks/useChatModel'
import { useChatDraft } from '../hooks/useChatDraft'
import { useFinancials } from '../hooks/useFinancials'
import { useFinancialsSelection } from '../hooks/useFinancialsSelection'
import { recordRecent } from '../hooks/useRecents'

// A Japanese company: chat and financials only, both from EDINET filings.
function Japan() {
  const { code = '' } = useParams<{ code: string }>()
  const { view, setView } = useCompanyView(JAPAN_VIEWS)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const scrollMemory = useScrollMemory()
  const { model, setModel, effort, setEffort } = useChatModel()
  const chat = useChat({ tckr: code, model, effort, reviewPath: JAPAN_REVIEW_PATH })
  const draft = useChatDraft()
  const financialsSelection = useFinancialsSelection()
  const financials = useFinancials(code, JAPAN_FINANCIALS_PATH)

  useEffect(() => {
    if (code) recordRecent(code, 'jp')
  }, [code])

  useSlashToChat(() => {
    if (view !== 'chat') setView('chat')
    requestAnimationFrame(() => inputRef.current?.focus())
  })

  const controls = (
    <section className="flex flex-col gap-3 pr-4">
      <h1 className="text-2xl font-bold text-slate-800">{code}</h1>
      <ViewNav views={JAPAN_VIEWS} value={view} onChange={setView} />
    </section>
  )

  return (
    <AppShell controls={controls}>
      {view === 'chat' && (
        <ChatView tckr={code} chat={chat} draft={draft} inputRef={inputRef} model={model} onModelChange={setModel} effort={effort} onEffortChange={setEffort} />
      )}
      {view === 'financials' && (
        <div {...scrollMemory} className="h-full overflow-y-auto p-6">
          <JapanFinancialsView
            filings={financials.filings}
            loading={financials.loading}
            error={financials.error}
            onRetry={financials.refresh}
            selection={financialsSelection}
          />
        </div>
      )}
    </AppShell>
  )
}

export default Japan
