import { mergeByDate } from './mergeByDate'
import { mergeRows } from './mergeRows'
import { ownedSources } from './ownedSources'
import { quarterColumns, quarterValue } from './quarterValues'
import { trimLabel } from './trimLabel'
import { FY_COLUMN, QUARTER_COLUMN, YTD_COLUMN } from '../../constants/statements'
import type { FilingStatements, Statement, StatementKey } from '../../services/types/FinancialsTypes'

// Names a column "end date:months covered". A year-to-date column's length comes
// from the 10-Q it is in (the Q2 10-Q's covers 6 months).
function cellId(column: string, filing: FilingStatements): string | null {
  const date = column.slice(0, 10)
  if (QUARTER_COLUMN.test(column)) return `${date}:3`
  if (filing.form === '10-K') return FY_COLUMN.test(column) ? `${date}:12` : null
  const quarter = Number(filing.quarter?.slice(1))
  return YTD_COLUMN.test(column) && quarter ? `${date}:${quarter * 3}` : null
}

// One column per fiscal quarter, from every 10-K and 10-Q.
export function mergeQuarterly(filings: FilingStatements[], statementKey: StatementKey): Statement | undefined {
  // A balance sheet is a snapshot at a date, so there is nothing to derive.
  if (statementKey === 'balance') return mergeByDate(filings, statementKey, () => true)

  const { sources, labels } = ownedSources(filings, statementKey, cellId)
  const rows = mergeRows(sources)
  const table = quarterColumns(labels).map((column) => ({
    ...column,
    values: rows.map((row) => quarterValue(row, column.date, labels)),
  }))
  // Drop quarters nothing could be found or derived for.
  const columns = table.filter((column) => column.values.some((value) => value !== null))
  if (columns.length === 0) return undefined
  return {
    columns: columns.map((column) => column.label),
    // A line with no figure in any quarter (only ever reported annually) is left out.
    rows: rows
      .map(({ row }, r) => ({ ...row, label: trimLabel(row.label), values: columns.map((column) => column.values[r]) }))
      .filter((row) => row.abstract || row.values.some((value) => value !== null)),
  }
}
