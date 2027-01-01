import TickerSearch from '../../shared/TickerSearch'
import RecentList from './RecentList'
import MarketPicker from './MarketPicker'

interface SidebarProps {
  children?: React.ReactNode
  onClose: () => void
}

function Sidebar({ children, onClose }: SidebarProps) {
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
    </div>
  )
}

export default Sidebar
