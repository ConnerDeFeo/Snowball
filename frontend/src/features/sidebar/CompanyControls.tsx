import LoadEarlier from '../company/LoadEarlier'
import ViewNav from './ViewNav'
import ProgressBar from '../../shared/ProgressBar'
import Button from '../../shared/Button'
import { isFetchActive } from '../../hooks/filingsFetchReducer'
import type { FetchState } from '../../hooks/filingsFetchReducer'
import type { CompanyView } from '../../constants/companyViews'

interface CompanyControlsProps {
  tckr: string
  yearsLoaded: number[]
  noEarlier: boolean
  onLoadYear: (year: number) => void
  view: CompanyView
  onViewChange: (view: CompanyView) => void
  onFetchFilings: () => void
  fetchState: FetchState
}

function CompanyControls(p: CompanyControlsProps) {
  const { fetchState } = p
  const active = isFetchActive(fetchState)

  return (
    <section className="flex flex-col gap-3 pr-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-800">{p.tckr}</h1>
        {active ? (
          <div className="w-28" title={`${fetchState.completed}/${fetchState.total}`}>
            <ProgressBar completed={fetchState.completed} total={fetchState.total} />
          </div>
        ) : (
          <Button variant="ghost" size="xs" onClick={p.onFetchFilings}>
            Fetch filings
          </Button>
        )}
      </div>
      <LoadEarlier
        yearsLoaded={p.yearsLoaded}
        noEarlier={p.noEarlier}
        busy={active}
        onLoad={p.onLoadYear}
      />
      <ViewNav value={p.view} onChange={p.onViewChange} />
    </section>
  )
}

export default CompanyControls
