import DocumentPage from '../../shared/DocumentPage'
import { useEvent } from '../../hooks/useEvent'
import type { DocSelection } from '../../hooks/useDocSelection'
import type { EventMeta } from '../../services/types/EventsTypes'

function EventDocument({ tckr, event, selection }: { tckr: string; event: EventMeta; selection: DocSelection }) {
  const { markdown, error, loading } = useEvent(tckr, event.id)

  return (
    <DocumentPage
      title={`8-K · ${event.filing_date}`}
      onBack={selection.back}
      markdown={markdown}
      loading={loading}
      error={error}
      emptyText="This event has no text."
      scrollTop={selection.scrollTop}
    />
  )
}

export default EventDocument
