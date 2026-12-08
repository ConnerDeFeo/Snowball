import type { AmendmentFiling } from '../../services/types/AmendmentsTypes'

interface AmendmentListProps {
  filings: AmendmentFiling[]
  selectedId: string
  onSelect: (id: string) => void
}

function AmendmentList({ filings, selectedId, onSelect }: AmendmentListProps) {
  return (
    <div className="flex flex-col gap-1">
      {filings.map((f) => (
        <button
          key={f.id}
          onClick={() => onSelect(f.id)}
          className={`cursor-pointer rounded-lg px-3 py-2 text-left transition-colors ${
            f.id === selectedId ? 'bg-white shadow-sm' : 'hover:bg-white/60'
          }`}
        >
          <p className="text-sm font-semibold text-slate-800">{f.filing_date}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <span className="rounded-full bg-secondary-ice px-2 py-0.5 text-xs text-secondary-deep">{f.form}</span>
            {f.period_of_report && <span className="text-xs text-slate-500">period {f.period_of_report}</span>}
          </div>
        </button>
      ))}
    </div>
  )
}

export default AmendmentList
