// One proxy statement (DEF 14A). id is "{filing_date}_{accession}".
export interface ProxyFiling {
  id: string
  form: string
  filing_date: string
  period_of_report: string | null
}

export interface ProxyBody {
  markdown: string
}
