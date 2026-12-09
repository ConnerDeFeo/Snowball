import Tile from '../../shared/Tile'
import type { AmendmentFiling } from '../../services/types/AmendmentsTypes'

interface AmendmentListProps {
  filings: AmendmentFiling[]
  onSelect: (id: string) => void
}

function AmendmentList({ filings, onSelect }: AmendmentListProps) {
  return (
    <div className="grid h-full grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] content-start gap-3 overflow-y-auto">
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

export default AmendmentList
