import FullRow from './FullRow'
import { currencyOf } from './currencyOf'
import { formatValue } from './formatValue'
import { periodColumns } from './periodColumns'
import type { Statement } from '../../services/types/FinancialsTypes'

interface StatementTableProps {
  statement: Statement
  // Extra controls shown after a row's label.
  rowActions?: (index: number) => React.ReactNode
  // Shown as a full-width row above the others.
  topRow?: React.ReactNode
  // If this returns something for a row, it is shown in place of that row.
  replaceRow?: (index: number) => React.ReactNode
}

const INDENT_REM = 1

function StatementTable({ statement: raw, rowActions, topRow, replaceRow }: StatementTableProps) {
  const statement = periodColumns(raw)
  const currency = currencyOf(statement.rows).toUpperCase()
  const span = statement.columns.length + 1
  return (
    <div className="@container overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-secondary-ice text-left text-xs uppercase tracking-wide text-slate-400">
            <th className="py-2 pr-4 font-semibold">{currency} in millions, except per-share</th>
            {statement.columns.map((column) => (
              <th key={column} className="whitespace-nowrap px-3 py-2 text-right font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {topRow && <FullRow span={span}>{topRow}</FullRow>}
          {statement.rows.map((row, i) => {
            const replacement = replaceRow?.(i)
            if (replacement) return <FullRow key={i} span={span}>{replacement}</FullRow>
            return (
              <tr key={i} className="group border-b border-secondary-ice/60">
                <td
                  className={`py-1.5 pr-4 ${row.abstract ? 'font-semibold text-slate-800' : 'text-slate-700'}`}
                  style={{ paddingLeft: `${row.level * INDENT_REM}rem` }}
                >
                  {/* A div, because browsers don't reliably apply min-width to a table cell. */}
                  <div className="flex min-w-56 items-center gap-2">
                    {row.label}
                    {rowActions?.(i)}
                  </div>
                </td>
                {row.values.map((value, j) => (
                  <td key={j} className="whitespace-nowrap px-3 py-1.5 text-right tabular-nums text-slate-800">
                    {row.abstract ? '' : formatValue(value, row.unit)}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default StatementTable
