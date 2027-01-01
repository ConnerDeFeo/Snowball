import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import AppShell from '../shared/layout/AppShell';
import CompanyControls from '../features/sidebar/CompanyControls';
import ViewFrame from '../features/company/ViewFrame';
import FinancialsView from '../features/financials/FinancialsView';
import ProxiesView from '../features/proxies/ProxiesView';
import EventsView from '../features/events/EventsView';
import InsidersView from '../features/insiders/InsidersView';
import AmendmentsView from '../features/amendments/AmendmentsView';
import ChatView from '../features/company/subfeatures/chat/ChatView';
import { useCompanyView } from '../hooks/useCompanyView';
import { useAutoFetchFilings } from '../hooks/useAutoFetchFilings';
import { useChatPanel } from '../hooks/useChatPanel';
import { useFilingsFetch } from '../hooks/useFilingsFetch';
import { isFetchActive } from '../hooks/filingsFetchReducer';
import { useCompanyData } from '../hooks/useCompanyData';
import { useFormulas } from '../hooks/useFormulas';
import { useFinancialsSelection } from '../hooks/useFinancialsSelection';
import { useDocSelection } from '../hooks/useDocSelection';
import { recordRecent } from '../hooks/useRecents';

function Company() {
  const { tckr = '' } = useParams<{ tckr: string }>()
  const { view, setView } = useCompanyView()

  const chatPanel = useChatPanel({ tckr, view, setView })
  const financialsSelection = useFinancialsSelection()
  const eventsSelection = useDocSelection()
  const amendmentsSelection = useDocSelection()
  const proxiesSelection = useDocSelection()
  const { coverage, financials, proxies, events, insiders, amendments, refreshAll } = useCompanyData(tckr)
  const formulas = useFormulas(tckr)
  const { state, start, cancel } = useFilingsFetch(tckr)

  useEffect(() => {
    if (tckr) recordRecent(tckr)
    cancel() // clear the previous company's fetch state (and its error banner)
  }, [tckr, cancel])

  // A finished fetch may have just downloaded new filings, so reload their statements, events and loaded years.
  useEffect(() => {
    if (state.phase === 'done') refreshAll()
  }, [state.phase, refreshAll])

  const active = isFetchActive(state)

  // Opening a company with nothing loaded fetches the default window of filings (all tabs share them).
  useAutoFetchFilings({
    enabled: !coverage.loading,
    empty: coverage.yearsLoaded.length === 0,
    busy: active,
    fetch: () => start(),
    key: tckr,
  })

  const controls = (
    <CompanyControls
      tckr={tckr}
      yearsLoaded={coverage.yearsLoaded}
      noEarlier={coverage.noEarlier}
      onLoadYear={(year) => start(year)}
      view={view}
      onViewChange={setView}
      onFetchFilings={() => start()}
      fetchState={state}
    />
  )

  return (
    <AppShell controls={controls}>
      {view === 'chat' && <ChatView panel={chatPanel} />}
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
