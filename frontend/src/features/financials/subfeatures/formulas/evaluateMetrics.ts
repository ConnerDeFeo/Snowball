import { parseFormula } from './parseFormula'
import { findRow } from './resolveRefs'
import { statementsCurrency } from '../../currencyOf'
import { PERCENT_UNIT, PERIOD_COLUMN, STATEMENTS } from '../../../../constants/statements'
import type { MergedStatements } from './mergedStatements'
import type { Formula } from '../../../../services/types/FormulasTypes'
import type { Statement, StatementRow } from '../../../../services/types/FinancialsTypes'

const PERCENT = 100

// A column's end date ("2024-09-28") is what lines up the three statements,
// since the balance sheet's column has no "(FY)" or "(Q1)" after it.
function dateOf(column: string): string {
  return column.slice(0, 10)
}

function figure(statements: MergedStatements, formula: Formula, name: string, date: string): number | null {
  const ref = formula.refs[name]
  const statement = ref && statements[ref.statement]
  if (!ref || !statement) return null
  const row = statement.rows[findRow(statement, ref)]
  const column = statement.columns.findIndex((c) => dateOf(c) === date)
  const value = row && column >= 0 ? row.values[column] : null
  return typeof value === 'number' ? value : null
}

function metricRow(statements: MergedStatements, formula: Formula, dates: string[], currency: string): StatementRow {
  const parsed = parseFormula(formula.expression)
  const values = dates.map((date) => {
    if ('error' in parsed) return null
    const figures = new Map(parsed.names.map((name) => [name, figure(statements, formula, name, date)]))
    // A missing figure counts as 0, unless the column has none of them at all.
    if (figures.size > 0 && [...figures.values()].every((v) => v === null)) return null
    const result = parsed.evaluate((name) => figures.get(name) ?? 0)
    return result !== null && formula.format === 'percent' ? result * PERCENT : result
  })
  return {
    label: formula.format === 'percent' ? `${formula.name} (%)` : formula.name,
    level: 0,
    abstract: false,
    unit: formula.format === 'usd' ? `${currency}-metric` : formula.format === 'percent' ? PERCENT_UNIT : null,
    values,
  }
}

// One row per formula, with the same columns as the statements it reads from.
export function evaluateMetrics(statements: MergedStatements, formulas: Formula[]): Statement | undefined {
  const base = STATEMENTS.map((s) => statements[s.value]).find(Boolean)
  if (!base || formulas.length === 0) return undefined
  const columns = base.columns.filter((c) => PERIOD_COLUMN.test(c))
  const dates = columns.map(dateOf)
  const currency = statementsCurrency(statements)
  return { columns, rows: formulas.map((formula) => metricRow(statements, formula, dates, currency)) }
}
