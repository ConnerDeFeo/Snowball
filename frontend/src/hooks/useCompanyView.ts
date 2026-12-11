import { useSearchParams } from 'react-router-dom'
import { COMPANY_VIEWS, DEFAULT_VIEW, EDIT_CHECKLIST_VIEW } from '../constants/companyViews'
import type { CompanyView } from '../constants/companyViews'

// The selected company view lives in the URL (?view=), like the year range.
export function useCompanyView(views: readonly { value: CompanyView }[] = COMPANY_VIEWS) {
  const [searchParams, setSearchParams] = useSearchParams()
  const raw = searchParams.get('view')
  // The checklist editor only exists alongside the full set of tabs.
  const valid = (raw === EDIT_CHECKLIST_VIEW && views === COMPANY_VIEWS) || views.some((v) => v.value === raw)
  const view: CompanyView = valid ? (raw as CompanyView) : DEFAULT_VIEW

  function setView(next: CompanyView) {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev)
      params.set('view', next)
      return params
    })
  }

  return { view, setView }
}
