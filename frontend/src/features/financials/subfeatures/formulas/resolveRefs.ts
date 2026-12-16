import { rowNames } from './rowNames'
import { STATEMENTS } from '../../../../constants/statements'
import type { MergedStatements } from './mergedStatements'
import type { RowRef } from '../../../../services/types/FormulasTypes'
import type { Statement, StatementRow } from '../../../../services/types/FinancialsTypes'

// The row a ref points to: the same concept first, then the same label. -1 if neither.
export function findRow(statement: Statement, ref: RowRef): number {
  const sameMember = (row: StatementRow) => !row.abstract && (row.member ?? null) === ref.member
  const byConcept = ref.concept
    ? statement.rows.findIndex((row) => sameMember(row) && row.concept === ref.concept)
    : -1
  if (byConcept >= 0) return byConcept
  return statement.rows.findIndex((row) => sameMember(row) && row.label.toLowerCase() === ref.label.toLowerCase())
}

// Points each [name] at a row. A row picked from the list (`known`) is kept;
// any other name is matched to the row called that, income statement first.
export function resolveRefs(
  names: string[],
  known: Record<string, RowRef>,
  statements: MergedStatements,
): { refs: Record<string, RowRef> } | { error: string } {
  const refs: Record<string, RowRef> = {}
  for (const name of names) {
    if (known[name]) {
      refs[name] = known[name]
      continue
    }
    for (const { value: statementKey } of STATEMENTS) {
      const rows = statements[statementKey]?.rows ?? []
      const names = rowNames(rows)
      const row = rows.find((_, i) => names[i]?.toLowerCase() === name.toLowerCase())
      if (row) {
        refs[name] = { statement: statementKey, concept: row.concept ?? null, member: row.member ?? null, label: row.label }
        break
      }
    }
    if (!refs[name]) return { error: `No row called "${name}". Pick one from the list.` }
  }
  return { refs }
}
