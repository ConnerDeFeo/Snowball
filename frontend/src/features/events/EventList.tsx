import Tile from '../../shared/Tile'
import { useScrollMemory } from '../../hooks/useScrollMemory'
import { itemLabel } from '../../constants/eightKItems'
import type { EventMeta } from '../../services/types/EventsTypes'

interface EventListProps {
  events: EventMeta[]
  onSelect: (id: string) => void
}

function EventList({ events, onSelect }: EventListProps) {
  const scrollMemory = useScrollMemory()

  return (
    <div {...scrollMemory} className="grid h-full grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] content-start gap-3 overflow-y-auto">
      {events.map((e) => (
        <Tile key={e.id} onClick={() => onSelect(e.id)}>
          <p className="text-sm font-semibold text-slate-800">{e.filing_date}</p>
          <div className="mt-1 flex flex-wrap gap-1">
            {e.items.map((item) => (
              <span key={item} className="rounded-full bg-secondary-ice px-2 py-0.5 text-xs text-secondary-deep">
                {itemLabel(item)}
              </span>
            ))}
          </div>
        </Tile>
      ))}
    </div>
  )
}

export default EventList
