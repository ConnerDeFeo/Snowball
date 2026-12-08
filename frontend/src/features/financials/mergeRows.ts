import { rowKeys } from './rowKeys'
import type { StatementRow } from '../../services/types/FinancialsTypes'

export type Value = StatementRow['values'][number]

// One filing's rows, and the periods it owns: [cell id, index into row.values].
export interface Source {
  rows: StatementRow[]
  cells: [string, number][]
}

export interface MergedRow {
  key: string
  row: StatementRow
  values: Map<string, Value> // by cell id
}

// Lines up the rows of several filings. `sources` must be newest first.
export function mergeRows(sources: Source[]): MergedRow[] {
  const merged: MergedRow[] = []
  for (const { rows, cells } of sources) {
    const keys = rowKeys(rows)
    const used = new Set<MergedRow>()
    let at = 0 // where an unmatched row goes: after the last matched one
    rows.forEach((row, r) => {
      // Same concept first; same label covers a company switching concepts.
      let target =
        merged.find((m) => m.key === keys[r]) ??
        merged.find(
          (m) =>
            !used.has(m) &&
            !keys.includes(m.key) &&
            m.row.label === row.label &&
            m.row.abstract === row.abstract &&
            (m.row.member ?? '') === (row.member ?? ''),
        )
      if (!target) {
        // A line only older filings have is kept only if it fills one of their periods.
        if (!row.abstract && !cells.some(([, i]) => row.values[i] !== null)) return
        target = { key: keys[r], row, values: new Map() }
        merged.splice(at, 0, target)
      }
      used.add(target)
      at = merged.indexOf(target) + 1
      for (const [id, i] of cells) target.values.set(id, row.values[i])
    })
  }
  return merged
}
