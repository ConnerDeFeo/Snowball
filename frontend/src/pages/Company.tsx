import { useCallback, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import AppShell from '../shared/layout/AppShell';
import CompanyControls from '../features/sidebar/CompanyControls';
import ChecklistView from '../features/company/ChecklistView';
import ViewFrame from '../features/company/ViewFrame';
import FinancialsView from '../features/financials/FinancialsView';
import ProxiesView from '../features/proxies/ProxiesView';
import EventsView from '../features/events/EventsView';
import InsidersView from '../features/insiders/InsidersView';
import AmendmentsView from '../features/amendments/AmendmentsView';
import ChecklistEditor from '../features/checklist/ChecklistEditor';
import { EDIT_CHECKLIST_VIEW } from '../constants/companyViews';
import ChatView from '../features/company/subfeatures/chat/ChatView';
import { useCompanyView } from '../hooks/useCompanyView';
import { useSelectedCategory } from '../hooks/useSelectedCategory';
import { useAutoFetchFilings } from '../hooks/useAutoFetchFilings';
import { useChatPanel } from '../hooks/useChatPanel';
import { useEvidenceRun } from '../hooks/useEvidenceRun';
import { isRunActive } from '../hooks/evidenceRunReducer';
import { useCompanyData } from '../hooks/useCompanyData';
import { useCompanyEvidence } from '../hooks/useCompanyEvidence';
import { useFormulas } from '../hooks/useFormulas';
import { useFinancialsSelection } from '../hooks/useFinancialsSelection';
import { useDocSelection } from '../hooks/useDocSelection';
import { recordRecent } from '../hooks/useRecents';

function Company() {
  const { tckr = '' } = useParams<{ tckr: string }>()
  const { view, setView } = useCompanyView()
  const { categoryId, select: selectCategory } = useSelectedCategory()

  const chatPanel = useChatPanel({ tckr, view, setView })
  const financialsSelection = useFinancialsSelection()
  const eventsSelection = useDocSelection()
  const amendmentsSelection = useDocSelection()
  const proxiesSelection = useDocSelection()
  const { coverage, financials, proxies, events, insiders, amendments, refreshAll } = useCompanyData(tckr)
  const formulas = useFormulas(tckr)
  const { categories, count, error, loading, refresh, addResults, clearResults } = useCompanyEvidence(tckr)
  const { state, start, cancel } = useEvidenceRun({ tckr, onResult: addResults })

  useEffect(() => {
    if (tckr) recordRecent(tckr)
    clearResults() // drops this tab's run results when the ticker changes
    cancel() // clear the previous company's run state (and its error banner)
  }, [tckr, cancel, clearResults])

  // A finished run may have just downloaded new filings, so reload their statements, events and loaded years.
  useEffect(() => {
    if (state.phase === 'done') refreshAll()
  }, [state.phase, refreshAll])

  const active = isRunActive(state)

  // Opening a company with nothing loaded fetches the default window of filings (all tabs share them).
  useAutoFetchFilings({
    enabled: !coverage.loading,
    empty: coverage.yearsLoaded.length === 0,
    busy: active,
    fetch: () => start({ kind: 'documents-only' }),
    key: tckr,
  })

  // After any checklist edit: drop this tab's run results (they're stored server-side) and reload,
  // so deleted/renamed categories and questions show up in the sidebar and Checklist tab.
  const onChecklistChanged = useCallback(() => {
    clearResults()
    refresh()
  }, [clearResults, refresh])

  const selectedCategoryId = categories.find((c) => c.id === categoryId)?.id ?? categories[0]?.id

  const controls = (
    <CompanyControls
      tckr={tckr}
      yearsLoaded={coverage.yearsLoaded}
      noEarlier={coverage.noEarlier}
      onLoadYear={(year) => start({ kind: 'documents-only', year })}
      view={view}
      onViewChange={setView}
      checklistCount={count}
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
      {view === 'chat' && <ChatView panel={chatPanel} />}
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
        <ViewFrame state={state}>
          <FinancialsView formulas={formulas} list={financials} fetching={active} selection={financialsSelection} />
        </ViewFrame>
      )}
      {view === 'proxies' && (
        <ViewFrame state={state} fill>
          <ProxiesView tckr={tckr} selection={proxiesSelection} list={proxies} fetching={active} />
        </ViewFrame>
      )}
      {view === 'insiders' && (
        <ViewFrame state={state}>
          <InsidersView list={insiders} fetching={active} />
        </ViewFrame>
      )}
      {view === 'events' && (
        <ViewFrame state={state} fill>
          <EventsView tckr={tckr} selection={eventsSelection} list={events} fetching={active} />
        </ViewFrame>
      )}
      {view === 'amendments' && (
        <ViewFrame state={state} fill>
          <AmendmentsView tckr={tckr} selection={amendmentsSelection} list={amendments} fetching={active} />
        </ViewFrame>
      )}
    </AppShell>
  )
}

export default Company;
