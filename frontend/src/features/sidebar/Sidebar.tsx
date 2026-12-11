import { NavLink } from 'react-router-dom'
import TickerSearch from '../../shared/TickerSearch'
import RecentList from './RecentList'
import MarketPicker from './MarketPicker'
import { useMarket } from '../../hooks/useMarket'

interface SidebarProps {
  children?: React.ReactNode
  // Set on the company page so the editor opens in place instead of navigating away.
  onEditChecklist?: () => void
  editingChecklist?: boolean
  onClose: () => void
}

const EDIT_LINK_CLASS = 'mr-4 rounded-lg px-3 py-2 text-sm font-medium transition-colors'
const activeClass = (active: boolean) =>
  active ? 'bg-white text-secondary-deep shadow-sm' : 'text-slate-600 hover:bg-white/60'

function Sidebar({ children, onEditChecklist, editingChecklist, onClose }: SidebarProps) {
  const { market } = useMarket()

  return (
    <div className="flex h-full flex-col gap-4 border-r border-secondary-ice bg-secondary-ice/40 py-4 pl-4">
      <div className="flex items-center justify-between pr-4">
        <div className="flex items-center gap-2 text-lg font-bold text-slate-800">
          <button
            onClick={onClose}
            className="cursor-pointer rounded-lg px-1 text-secondary-deep hover:bg-secondary-ice"
            aria-label="Close menu"
          >
            ❄
          </button>
          Snowball
        </div>
        <MarketPicker />
      </div>
      <div className="pr-4">
        <TickerSearch />
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto">
        {children}
        <RecentList />
      </div>

      {/* Japan has no checklist. */}
      {market === 'jp' ? null : onEditChecklist ? (
        <button
          data-close
          onClick={onEditChecklist}
          className={`${EDIT_LINK_CLASS} cursor-pointer text-left ${activeClass(!!editingChecklist)}`}
        >
          ✎ Edit checklist
        </button>
      ) : (
        <NavLink to="/checklist" className={({ isActive }) => `${EDIT_LINK_CLASS} ${activeClass(isActive)}`}>
          ✎ Edit checklist
        </NavLink>
      )}
    </div>
  )
}

export default Sidebar
