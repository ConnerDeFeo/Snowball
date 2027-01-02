export const FETCH_FILINGS_TOOL = 'fetch_filings'

// Display names for the review agent's tools; unknown tools show their raw name.
export const TOOL_LABELS: Record<string, string> = {
  read_section: 'Reading section',
  grep_filing_tool: 'Searching filing',
  grep_proxy_tool: 'Searching proxy',
  read_proxy: 'Reading proxy',
  list_8k_filings: 'Listing 8-Ks',
  read_8k: 'Reading 8-K',
  [FETCH_FILINGS_TOOL]: 'Fetching filings',
}
