import { useState } from 'react'
import type { FinancialsMode } from '../constants/statements'
import type { StatementKey } from '../services/types/FinancialsTypes'

// Financials view choices, held above the view so they survive switching tabs.
export function useFinancialsSelection() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [statementKey, setStatementKey] = useState<StatementKey>('income')
  const [mode, setMode] = useState<FinancialsMode>('annual')
  return { selectedId, setSelectedId, statementKey, setStatementKey, mode, setMode }
}
