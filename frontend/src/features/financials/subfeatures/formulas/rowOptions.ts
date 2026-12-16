import { rowNames } from './rowNames'
import { STATEMENTS } from '../../../../constants/statements'
import type { MergedStatements } from './mergedStatements'
import type { RowRef } from '../../../../services/types/FormulasTypes'

export interface RowOption {
  key: string
  name: string
  ref: RowRef
  text: string
}

// Every row of the three statements that a formula can use.
export function rowOptions(statements: MergedStatements): RowOption[] {
  return STATEMENTS.flatMap(({ value: statement, label }) => {
    const rows = statements[statement]?.rows ?? []
    const names = rowNames(rows)
    return rows.flatMap((row, i) => {
      const name = names[i]
      if (name === null) return []
      const member = row.member ?? null
      return {
        key: `${statement}|${i}`,
        name,
        ref: { statement, concept: row.concept ?? null, member, label: row.label },
        text: `${label} · ${name}${member ? ` (${member})` : ''}`,
      }
    })
  })
}
