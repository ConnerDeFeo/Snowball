import { useCallback, useEffect, useState } from 'react'
import * as FormulasService from '../services/FormulasService'
import { ApiError } from '../services/API'
import type { Formula, FormulaBody } from '../services/types/FormulasTypes'

// A company's saved custom metrics.
export function useFormulas(tckr: string) {
  // Stored with the ticker it was fetched for, so another ticker's formulas are never shown.
  const [data, setData] = useState<{ key: string; formulas: Formula[] }>({ key: '', formulas: [] })
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setData({ key: tckr, formulas: await FormulasService.getFormulas(tckr) })
      setError(null)
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Failed to load custom metrics')
    }
  }, [tckr])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads the current ticker's formulas on mount and whenever it changes
    refresh()
  }, [refresh])

  // Passing an id edits that formula; otherwise it is added.
  async function save(body: FormulaBody, id?: string) {
    if (id) await FormulasService.updateFormula(tckr, id, body)
    else await FormulasService.createFormula(tckr, body)
    await refresh()
  }

  async function remove(id: string) {
    await FormulasService.deleteFormula(tckr, id)
    await refresh()
  }

  return { formulas: data.key === tckr ? data.formulas : [], error, save, remove }
}
