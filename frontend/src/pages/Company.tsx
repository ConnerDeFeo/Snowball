import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import AppShell from '../shared/layout/AppShell';
import CompanyControls from '../features/sidebar/CompanyControls';
import ChecklistView from '../features/company/ChecklistView';
import RunBanner from '../features/company/RunBanner';
import FinancialsView from '../features/financials/FinancialsView';
import ProxiesView from '../features/proxies/ProxiesView';
import EventsView from '../features/events/EventsView';
import InsidersView from '../features/insiders/InsidersView';
import AmendmentsView from '../features/amendments/AmendmentsView';
import ChecklistEditor from '../features/checklist/ChecklistEditor';
import { EDIT_CHECKLIST_VIEW } from '../constants/companyViews';
import ChatView from '../features/company/subfeatures/chat/ChatView';
import { mergeEvidence } from '../features/company/mergeEvidence';
import { countAnswered } from '../features/company/evidenceStats';
import { useCoverage } from '../hooks/useCoverage';
import { useCompanyView } from '../hooks/useCompanyView';
import { useSelectedCategory } from '../hooks/useSelectedCategory';
import { useAutoFetchFilings } from '../hooks/useAutoFetchFilings';
import { useSlashToChat } from '../hooks/useSlashToChat';
import { useScrollMemory } from '../hooks/useScrollMemory';
import { useChat } from '../hooks/useChat';
import { useChatModel } from '../hooks/useChatModel';
import { useChatDraft } from '../hooks/useChatDraft';
import { useEvidenceRun } from '../hooks/useEvidenceRun';
import { useEvidence } from '../hooks/useEvidence';
import { useFinancials } from '../hooks/useFinancials';
import { useFormulas } from '../hooks/useFormulas';
import { useFinancialsSelection } from '../hooks/useFinancialsSelection';
import { useDocSelection } from '../hooks/useDocSelection';
import { useProxies } from '../hooks/useProxies';
import { useEvents } from '../hooks/useEvents';
import { useInsiders } from '../hooks/useInsiders';
import { useAmendments } from '../hooks/useAmendments';
import { recordRecent } from '../hooks/useRecents';
import type { EvidenceCategory } from '../services/types/EvidenceTypes';

function Company() {
  const { tckr = '' } = useParams<{ tckr: string }>()
  const { view, setView } = useCompanyView()
  const { categoryId, select: selectCategory } = useSelectedCategory()
  const [sessionEvidence, setSessionEvidence] = useState<EvidenceCategory[]>([])
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const scrollMemory = useScrollMemory()

  const { model, setModel, effort, setEffort } = useChatModel()
  const chat = useChat({ tckr, model, effort })
  const draft = useChatDraft()
  const financialsSelection = useFinancialsSelection()
  const eventsSelection = useDocSelection()
  const amendmentsSelection = useDocSelection()
  const proxiesSelection = useDocSelection()
  const coverage = useCoverage(tckr)
  const { serverEvidence, error, loading, refresh } = useEvidence(tckr)
  const financials = useFinancials(tckr)
  const formulas = useFormulas(tckr)
  const proxies = useProxies(tckr)
  const events = useEvents(tckr)
  const insiders = useInsiders(tckr)
  const amendments = useAmendments(tckr)

  const onResult = useCallback(
    (categories: EvidenceCategory[]) => setSessionEvidence((prev) => [...prev, ...categories]),
    [],
  )
  const { state, start, cancel } = useEvidenceRun({ tckr, onResult })

  useEffect(() => {
    if (tckr) recordRecent(tckr)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- drops this tab's run results when the ticker changes
    setSessionEvidence([])
    cancel() // clear the previous company's run state (and its error banner)
  }, [tckr, cancel])

  // A finished run may have just downloaded new filings, so reload their statements, events and loaded years.
  const { refresh: refreshCoverage } = coverage
  const { refresh: refreshFinancials } = financials
  const { refresh: refreshProxies } = proxies
  const { refresh: refreshEvents } = events
  const { refresh: refreshInsiders } = insiders
  const { refresh: refreshAmendments } = amendments
  useEffect(() => {
    if (state.phase === 'done') {
      refreshCoverage()
      refreshFinancials()
      refreshProxies()
      refreshEvents()
      refreshInsiders()
      refreshAmendments()
    }
  }, [state.phase, refreshCoverage, refreshFinancials, refreshProxies, refreshEvents, refreshInsiders, refreshAmendments])

  // Opening a company with nothing loaded fetches the default window of filings (all tabs share them).
  useAutoFetchFilings({
    enabled: !coverage.loading,
    empty: coverage.yearsLoaded.length === 0,
    busy: state.phase === 'fetching-docs' || state.phase === 'running',
    fetch: () => start({ kind: 'documents-only' }),
    key: tckr,
  })

  // After any checklist edit: drop this tab's run results (they're stored server-side) and reload,
  // so deleted/renamed categories and questions show up in the sidebar and Checklist tab.
  const onChecklistChanged = useCallback(() => {
    setSessionEvidence([])
    refresh()
  }, [refresh])

  useSlashToChat(() => {
    if (view !== 'chat') setView('chat')
    requestAnimationFrame(() => inputRef.current?.focus())
  })

  const categories = mergeEvidence(serverEvidence, sessionEvidence)
  const active = state.phase === 'fetching-docs' || state.phase === 'running'
  const answered = categories.reduce((sum, c) => sum + countAnswered(c), 0)
  const total = categories.reduce((sum, c) => sum + c.questions.length, 0)
  const selectedCategoryId = categories.find((c) => c.id === categoryId)?.id ?? categories[0]?.id

  const controls = (
    <CompanyControls
      tckr={tckr}
      yearsLoaded={coverage.yearsLoaded}
      noEarlier={coverage.noEarlier}
      onLoadYear={(year) => start({ kind: 'documents-only', year })}
      view={view}
      onViewChange={setView}
      checklistCount={total > 0 ? `${answered}/${total}` : ''}
      categories={categories}
      selectedCategoryId={selectedCategoryId}
      onSelectCategory={selectCategory}
      onFetchFilings={() => start({ kind: 'documents-only' })}
      onRunChecklist={() => start({ kind: 'checklist' })}
      onCancelRun={cancel}
      runState={state}
    />
  )

  return (
    <AppShell
      controls={controls}
      onEditChecklist={() => setView(EDIT_CHECKLIST_VIEW)}
      editingChecklist={view === EDIT_CHECKLIST_VIEW}
    >
      {view === EDIT_CHECKLIST_VIEW && <ChecklistEditor onChanged={onChecklistChanged} />}
      {view === 'chat' && (
        <ChatView tckr={tckr} chat={chat} draft={draft} inputRef={inputRef} model={model} onModelChange={setModel} effort={effort} onEffortChange={setEffort} />
      )}
      {view === 'checklist' && (
        <div className="h-full p-6">
          <ChecklistView
            categories={categories}
            selectedId={selectedCategoryId}
            loading={loading}
            error={error}
            onRetry={refresh}
            active={active}
            state={state}
            onStart={start}
            onEdit={() => setView(EDIT_CHECKLIST_VIEW)}
          />
        </div>
      )}
      {view === 'financials' && (
        <div {...scrollMemory} className="h-full overflow-y-auto p-6">
          <div className="mb-4 empty:hidden">
            <RunBanner state={state} />
          </div>
          <FinancialsView
            formulas={formulas}
            filings={financials.filings}
            loading={financials.loading}
            error={financials.error}
            onRetry={financials.refresh}
            fetching={active}
            selection={financialsSelection}
          />
        </div>
      )}
      {view === 'proxies' && (
        <div className="flex h-full flex-col p-6">
          <div className="mb-4 empty:hidden">
            <RunBanner state={state} />
          </div>
          <div className="min-h-0 flex-1">
            <ProxiesView
              tckr={tckr}
              selection={proxiesSelection}
              filings={proxies.filings}
              loading={proxies.loading}
              error={proxies.error}
              onRetry={proxies.refresh}
              fetching={active}
            />
          </div>
        </div>
      )}
      {view === 'insiders' && (
        <div {...scrollMemory} className="h-full overflow-y-auto p-6">
          <div className="mb-4 empty:hidden">
            <RunBanner state={state} />
          </div>
          <InsidersView
            filings={insiders.filings}
            loading={insiders.loading}
            error={insiders.error}
            onRetry={insiders.refresh}
            fetching={active}
          />
        </div>
      )}
      {view === 'events' && (
        <div className="flex h-full flex-col p-6">
          <div className="mb-4 empty:hidden">
            <RunBanner state={state} />
          </div>
          <div className="min-h-0 flex-1">
            <EventsView
              tckr={tckr}
              selection={eventsSelection}
              events={events.events}
              loading={events.loading}
              error={events.error}
              onRetry={events.refresh}
              fetching={active}
            />
          </div>
        </div>
      )}
      {view === 'amendments' && (
        <div className="flex h-full flex-col p-6">
          <div className="mb-4 empty:hidden">
            <RunBanner state={state} />
          </div>
          <div className="min-h-0 flex-1">
            <AmendmentsView
              tckr={tckr}
              selection={amendmentsSelection}
              filings={amendments.filings}
              loading={amendments.loading}
              error={amendments.error}
              onRetry={amendments.refresh}
              fetching={active}
            />
          </div>
        </div>
      )}
    </AppShell>
  )
}

export default Company;
