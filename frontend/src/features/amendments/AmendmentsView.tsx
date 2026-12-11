import LoadState from '../../shared/LoadState'
import FilingList from '../../shared/FilingList'
import FilingDocument from '../../shared/FilingDocument'
import { getAmendment } from '../../services/AmendmentsService'
import type { DocSelection } from '../../hooks/useDocSelection'
import type { TickerData } from '../../hooks/useTickerData'
import type { AmendmentFiling } from '../../services/types/AmendmentsTypes'

interface AmendmentsViewProps {
  tckr: string
  selection: DocSelection
  list: TickerData<AmendmentFiling>
  fetching: boolean
}

function AmendmentsView({ tckr, selection, list, fetching }: AmendmentsViewProps) {
  const selected = list.data.find((f) => f.id === selection.selectedId)

  return (
    <LoadState list={list} fetching={fetching} errorTitle="Couldn't load amendments" emptyTitle="No amendments" emptyText="No 10-K/A or 10-Q/A filings loaded.">
      {() => selected ? (
        <FilingDocument tckr={tckr} id={selected.id} title={`${selected.form} · ${selected.filing_date}`} load={getAmendment} selection={selection} emptyText="This amendment has no text." errorText="Failed to load amendment" />
      ) : (
        <FilingList filings={list.data} onSelect={selection.open} />
      )}
    </LoadState>
  )
}

export default AmendmentsView
