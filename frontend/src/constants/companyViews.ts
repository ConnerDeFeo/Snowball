export const COMPANY_VIEWS = [
  { value: 'chat', label: 'Chat' },
  { value: 'financials', label: 'Financials' },
  { value: 'checklist', label: 'Checklist' },
  { value: 'events', label: 'Events' },
  { value: 'insiders', label: 'Insiders' },
  { value: 'proxies', label: 'Proxies' },
  { value: 'amendments', label: 'Amendments' },
] as const

// Japanese companies only have these tabs.
export const JAPAN_VIEWS = COMPANY_VIEWS.filter((v) => v.value === 'chat' || v.value === 'financials')

// Not a tab in COMPANY_VIEWS: reached from the sidebar's "Edit checklist" button.
export const EDIT_CHECKLIST_VIEW = 'edit-checklist'

export type CompanyView = (typeof COMPANY_VIEWS)[number]['value'] | typeof EDIT_CHECKLIST_VIEW

export const DEFAULT_VIEW: CompanyView = 'chat'
