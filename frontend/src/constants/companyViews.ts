export const COMPANY_VIEWS = [
  { value: 'chat', label: 'Chat' },
  { value: 'financials', label: 'Financials' },
  { value: 'events', label: 'Events' },
  { value: 'insiders', label: 'Insiders' },
  { value: 'proxies', label: 'Proxies' },
  { value: 'amendments', label: 'Amendments' },
] as const

// Japanese companies only have these tabs.
export const JAPAN_VIEWS = COMPANY_VIEWS.filter((v) => v.value === 'chat' || v.value === 'financials')

export type CompanyView = (typeof COMPANY_VIEWS)[number]['value']

export const DEFAULT_VIEW: CompanyView = 'chat'
