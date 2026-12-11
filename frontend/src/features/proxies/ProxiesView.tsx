import LoadState from '../../shared/LoadState'
import FilingList from '../../shared/FilingList'
import FilingDocument from '../../shared/FilingDocument'
import { getProxy } from '../../services/ProxyService'
import type { DocSelection } from '../../hooks/useDocSelection'
import type { TickerData } from '../../hooks/useTickerData'
import type { ProxyFiling } from '../../services/types/ProxyTypes'

interface ProxiesViewProps {
  tckr: string
  selection: DocSelection
  list: TickerData<ProxyFiling>
  fetching: boolean
}

function ProxiesView({ tckr, selection, list, fetching }: ProxiesViewProps) {
  const selected = list.data.find((f) => f.id === selection.selectedId)

  return (
    <LoadState list={list} fetching={fetching} errorTitle="Couldn't load proxy statements" emptyTitle="No proxy statements yet" emptyText="Fetch filings to see them here.">
      {() => selected ? (
        <FilingDocument tckr={tckr} id={selected.id} title={`${selected.form} · ${selected.filing_date}`} load={getProxy} selection={selection} emptyText="This proxy statement has no text." errorText="Failed to load proxy statement" />
      ) : (
        <FilingList filings={list.data} onSelect={selection.open} />
      )}
    </LoadState>
  )
}

export default ProxiesView
