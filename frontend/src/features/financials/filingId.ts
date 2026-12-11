import type { FilingStatements } from '../../services/types/FinancialsTypes'

export function filingId(f: FilingStatements): string {
  return `${f.form}-${f.year}-${f.quarter ?? ''}`
}

// The picked filing, or the newest one.
export function findFiling(filings: FilingStatements[], selectedId: string | null): FilingStatements {
  return filings.find((f) => filingId(f) === selectedId) ?? filings[0]
}
