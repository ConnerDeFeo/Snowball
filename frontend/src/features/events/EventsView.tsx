import LoadState from '../../shared/LoadState'
import FilingList from '../../shared/FilingList'
import FilingDocument from '../../shared/FilingDocument'
import { getEvent } from '../../services/EventsService'
import { itemLabel } from '../../constants/eightKItems'
import type { DocSelection } from '../../hooks/useDocSelection'
import type { TickerData } from '../../hooks/useTickerData'
import type { EventMeta } from '../../services/types/EventsTypes'

interface EventsViewProps {
  tckr: string
  selection: DocSelection
  list: TickerData<EventMeta>
  fetching: boolean
}

function itemTags(event: EventMeta) {
  return event.items.map((item) => (
    <span key={item} className="rounded-full bg-secondary-ice px-2 py-0.5 text-xs text-secondary-deep">
      {itemLabel(item)}
    </span>
  ))
}

function EventsView({ tckr, selection, list, fetching }: EventsViewProps) {
  const selected = list.data.find((e) => e.id === selection.selectedId)

  return (
    <LoadState list={list} fetching={fetching} errorTitle="Couldn't load events" emptyTitle="No events yet" emptyText="Fetch filings to see 8-Ks here.">
      {() => selected ? (
        <FilingDocument tckr={tckr} id={selected.id} title={`8-K · ${selected.filing_date}`} load={getEvent} selection={selection} emptyText="This event has no text." errorText="Failed to load event" />
      ) : (
        <FilingList filings={list.data} onSelect={selection.open} renderTags={itemTags} />
      )}
    </LoadState>
  )
}

export default EventsView
