import type { StatementRow } from '../../services/types/FinancialsTypes'

// Identifies each row across filings. A concept can repeat within one statement
// (beginning and ending cash), so repeats are numbered in order.
export function rowKeys(rows: StatementRow[]): string[] {
  const seen = new Map<string, number>()
  return rows.map((row) => {
    const base = `${row.concept ?? row.label}|${row.member ?? ''}`
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    return `${base}|${n}`
  })
}
