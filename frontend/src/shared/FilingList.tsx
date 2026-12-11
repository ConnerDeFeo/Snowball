import Tile from './Tile'
import { useScrollMemory } from '../hooks/useScrollMemory'

interface Filing {
  id: string
  form: string
  filing_date: string
  period_of_report: string | null
}

interface FilingListProps {
  filings: Filing[]
  onSelect: (id: string) => void
}

function FilingList({ filings, onSelect }: FilingListProps) {
  const scrollMemory = useScrollMemory()

  return (
    <div {...scrollMemory} className="grid h-full grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] content-start gap-3 overflow-y-auto">
      {filings.map((f) => (
        <Tile key={f.id} onClick={() => onSelect(f.id)}>
          <p className="text-sm font-semibold text-slate-800">{f.filing_date}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <span className="rounded-full bg-secondary-ice px-2 py-0.5 text-xs text-secondary-deep">{f.form}</span>
            {f.period_of_report && <span className="text-xs text-slate-500">period {f.period_of_report}</span>}
          </div>
        </Tile>
      ))}
    </div>
  )
}

export default FilingList
