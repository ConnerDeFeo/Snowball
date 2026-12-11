import { useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import AppShell from '../shared/layout/AppShell'
import ViewNav from '../features/sidebar/ViewNav'
import ChatView from '../features/company/subfeatures/chat/ChatView'
import FinancialsView from '../features/financials/FinancialsView'
import { JAPAN_VIEWS } from '../constants/companyViews'
import { JAPAN_REVIEW_PATH } from '../constants/chat'
import { useCompanyView } from '../hooks/useCompanyView'
import { useSlashToChat } from '../hooks/useSlashToChat'
import { useChat } from '../hooks/useChat'
import { useChatModel } from '../hooks/useChatModel'
import { useChatDraft } from '../hooks/useChatDraft'
import { useFinancialsSelection } from '../hooks/useFinancialsSelection'
import { recordRecent } from '../hooks/useRecents'

// A Japanese company: chat and financials only. No Japan backend yet, so
// financials are empty and chat requests fail.
function Japan() {
  const { code = '' } = useParams<{ code: string }>()
  const { view, setView } = useCompanyView(JAPAN_VIEWS)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const { model, setModel, effort, setEffort } = useChatModel()
  const chat = useChat({ tckr: code, model, effort, reviewPath: JAPAN_REVIEW_PATH })
  const draft = useChatDraft()
  const financialsSelection = useFinancialsSelection()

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
        <div className="h-full overflow-y-auto p-6">
          <FinancialsView
            tckr={code}
            filings={[]}
            loading={false}
            error={null}
            onRetry={() => {}}
            fetching={false}
            selection={financialsSelection}
          />
        </div>
      )}
    </AppShell>
  )
}

export default Japan
