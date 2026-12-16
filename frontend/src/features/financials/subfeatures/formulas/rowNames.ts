import type { StatementRow } from '../../../../services/types/FinancialsTypes'

function sameName(a: StatementRow, b: StatementRow): boolean {
  return a.label.toLowerCase() === b.label.toLowerCase() && (a.member ?? null) === (b.member ?? null)
}

// The heading a row sits under, e.g. "Current liabilities".
function sectionOf(rows: StatementRow[], index: number): string | undefined {
  return rows.slice(0, index).findLast((r) => r.abstract && r.level < rows[index].level)?.label
}

// What a formula calls each row (null for headings). A label used by more than
// one row gets its section added, so each row has its own name.
export function rowNames(rows: StatementRow[]): (string | null)[] {
  return rows.map((row, i) => {
    if (row.abstract) return null
    const repeated = rows.some((other, j) => j !== i && !other.abstract && sameName(row, other))
    const section = repeated ? sectionOf(rows, i) : undefined
    return section ? `${row.label} (${section})` : row.label
  })
}
