import { Link } from 'react-router-dom'
import { useRecents } from '../../hooks/useRecents'
import { useMarket } from '../../hooks/useMarket'
import { marketInfo } from '../../constants/markets'

function RecentList() {
  const { market } = useMarket()
  const { recents, loading } = useRecents(market)
  const { path } = marketInfo(market)

  if (loading || recents.length === 0) return null

  return (
    <div className="pr-4">
      <p className="mb-1 px-3 text-xs font-semibold tracking-wide text-slate-400 uppercase">Recent</p>
      <ul className="flex flex-col">
        {recents.map((r) => (
          <li key={r.ticker}>
            <Link
              to={`${path}/${r.ticker}`}
              className="flex items-center justify-between rounded-lg px-3 py-1.5 text-sm text-slate-600 transition-colors hover:bg-white/60"
            >
              <span className="font-medium">{r.ticker}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default RecentList
