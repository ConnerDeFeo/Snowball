import { COMPANY_VIEWS } from '../../constants/companyViews'
import type { CompanyView } from '../../constants/companyViews'

interface ViewNavProps {
  views?: readonly (typeof COMPANY_VIEWS)[number][]
  value: CompanyView | null
  onChange: (view: CompanyView) => void
}

function ViewNav({ views = COMPANY_VIEWS, value, onChange }: ViewNavProps) {
  return (
    <nav className="flex flex-col gap-1">
      {views.map((v) => (
        <button
          key={v.value}
          data-close
          onClick={() => onChange(v.value)}
          className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
            v.value === value ? 'bg-white font-semibold text-secondary-deep shadow-sm' : 'text-slate-600 hover:bg-white/60'
          }`}
        >
          {v.label}
        </button>
      ))}
    </nav>
  )
}

export default ViewNav
