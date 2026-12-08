import { periodColumns } from './periodColumns'
import type { Source } from './mergeRows'
import type { FilingStatements, StatementKey } from '../../services/types/FinancialsTypes'

// Gives each period to the newest filing that reports it (`filings` is newest
// first). `cellId` names a column's period, or returns null to leave it out.
// `labels` maps each cell id to the column name it came from.
export function ownedSources(
  filings: FilingStatements[],
  statementKey: StatementKey,
  cellId: (column: string, filing: FilingStatements) => string | null,
) {
  const labels = new Map<string, string>()
  const sources: Source[] = filings.flatMap((filing) => {
    const raw = filing.statements[statementKey]
    if (!raw) return []
    const { columns, rows } = periodColumns(raw)
    const cells: Source['cells'] = []
    columns.forEach((column, i) => {
      const id = cellId(column, filing)
      if (id === null || labels.has(id)) return
      labels.set(id, column)
      cells.push([id, i])
    })
    return [{ rows, cells }]
  })
  return { sources, labels }
}
