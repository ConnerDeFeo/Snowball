import type { MergedRow, Value } from './mergeRows'
import { QUARTER_COLUMN, QUARTER_GAP_DAYS } from '../../constants/statements'

const DAY_MS = 86_400_000

// Cell ids are "end date:months covered"; `labels` holds every id that was reported.
function monthsAt(date: string, labels: Map<string, string>): number[] {
  return [3, 6, 9, 12].filter((months) => labels.has(`${date}:${months}`))
}

// One column per end date, newest first.
export function quarterColumns(labels: Map<string, string>) {
  const dates = [...new Set([...labels.keys()].map((id) => id.slice(0, 10)))].sort().reverse()
  return dates.map((date) => {
    // The longest span ending here says which quarter it is; a lone 3-month column already says.
    const longest = Math.max(...monthsAt(date, labels))
    const quarter = longest > 3 ? longest / 3 : QUARTER_COLUMN.exec(labels.get(`${date}:3`) ?? '')?.[1]
    return { date, label: `${date} (Q${quarter})` }
  })
}

// The cumulative total one quarter before `date`.
function previous(row: MergedRow, date: string, months: number, labels: Map<string, string>): Value {
  const end = [...labels.keys()]
    .filter((id) => id.endsWith(`:${months}`))
    .map((id) => id.slice(0, 10))
    .find((other) => {
      const days = (Date.parse(date) - Date.parse(other)) / DAY_MS
      return days >= QUARTER_GAP_DAYS.min && days <= QUARTER_GAP_DAYS.max
    })
  return end ? (row.values.get(`${end}:${months}`) ?? null) : null
}

// The 3-month figure ending on `date`: as reported, else this total minus the one before.
export function quarterValue(row: MergedRow, date: string, labels: Map<string, string>): Value {
  const reported = row.values.get(`${date}:3`) ?? null
  if (reported !== null) return reported
  // Only dollar flows can be subtracted: not balances, per-share amounts or share counts.
  if (row.row.instant || row.row.unit?.toLowerCase() !== 'usd') return null
  for (const months of monthsAt(date, labels)) {
    if (months === 3) continue
    const total = row.values.get(`${date}:${months}`)
    const before = previous(row, date, months - 3, labels)
    if (typeof total === 'number' && typeof before === 'number') return total - before
  }
  return null
}
