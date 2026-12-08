// One 10-K/A or 10-Q/A. id is "{filing_date}_{accession}".
export interface AmendmentFiling {
  id: string
  form: string
  filing_date: string
  period_of_report: string | null
}

export interface AmendmentBody {
  markdown: string
}
