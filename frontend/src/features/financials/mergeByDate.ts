import { mergeRows } from './mergeRows'
import { ownedSources } from './ownedSources'
import { trimLabel } from './trimLabel'
import type { FilingStatements, Statement, StatementKey } from '../../services/types/FinancialsTypes'

// One column per period end date, newest first. `include` picks which columns count.
export function mergeByDate(
  filings: FilingStatements[],
  statementKey: StatementKey,
  include: (column: string) => boolean,
): Statement | undefined {
  const { sources, labels } = ownedSources(filings, statementKey, (column) =>
    include(column) ? column.slice(0, 10) : null,
  )
  if (labels.size === 0) return undefined
  const dates = [...labels.keys()].sort().reverse()
  return {
    columns: dates.map((date) => labels.get(date)!),
    rows: mergeRows(sources).map(({ row, values }) => ({
      ...row,
      label: trimLabel(row.label),
      values: dates.map((date) => values.get(date) ?? null),
    })),
  }
}
