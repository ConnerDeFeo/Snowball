import { Link } from 'react-router-dom'
import { useRecents } from '../../hooks/useRecents'
import { useMarket } from '../../hooks/useMarket'
import { marketInfo } from '../../constants/markets'

function RecentCompanies() {
  const { market } = useMarket()
  const { recents, loading } = useRecents(market)
  const { path } = marketInfo(market)

  if (loading || recents.length === 0) return null

  return (
    <div className="flex max-w-xl flex-wrap justify-center gap-2">
      {recents.map((r) => (
        <Link
          key={r.ticker}
          to={`${path}/${r.ticker}`}
          className="rounded-full border border-secondary-ice px-4 py-1.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-secondary-ice"
        >
          {r.ticker}
        </Link>
      ))}
    </div>
  )
}

export default RecentCompanies
