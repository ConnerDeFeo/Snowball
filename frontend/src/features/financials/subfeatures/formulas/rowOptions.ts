import { STATEMENTS } from '../../../../constants/statements'
import type { MergedStatements } from './mergedStatements'
import type { RowRef } from '../../../../services/types/FormulasTypes'

export interface RowOption {
  key: string
  ref: RowRef
  text: string
}

// Every row of the three statements that a formula can use.
export function rowOptions(statements: MergedStatements): RowOption[] {
  return STATEMENTS.flatMap(({ value: statement, label }) =>
    (statements[statement]?.rows ?? []).flatMap((row, i) => {
      if (row.abstract) return []
      const member = row.member ?? null
      return {
        key: `${statement}|${i}`,
        ref: { statement, concept: row.concept ?? null, member, label: row.label },
        text: `${label} · ${row.label}${member ? ` (${member})` : ''}`,
      }
    }),
  )
}
