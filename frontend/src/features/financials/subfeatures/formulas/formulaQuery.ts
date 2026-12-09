import { MAX_SUGGESTIONS, MIN_QUERY_LENGTH } from '../../../../constants/formulas'
import type { RowOption } from './rowOptions'

// The partly typed row name at the cursor, and where it starts.
export function currentQuery(text: string, cursor: number): { start: number; query: string } | null {
  const before = text.slice(0, cursor)
  const open = before.lastIndexOf('[')
  let start: number
  let query: string
  if (open > before.lastIndexOf(']')) {
    // Inside an open [, everything after it is the name (it may hold any character).
    start = open
    query = before.slice(open + 1)
  } else {
    // Otherwise the words since the last operator or bracket.
    const typed = /[A-Za-z&',.\- ]*$/.exec(before)?.[0] ?? ''
    // A leading "-" is a minus sign, not part of the name.
    query = typed.replace(/^[\s\-.,]+/, '')
    start = cursor - query.length
  }
  query = query.trim()
  return query.length >= MIN_QUERY_LENGTH ? { start, query } : null
}

// Rows containing every typed word.
export function matchRows(options: RowOption[], query: string): RowOption[] {
  const words = query.toLowerCase().split(/\s+/)
  return options
    .filter((option) => words.every((word) => option.text.toLowerCase().includes(word)))
    .slice(0, MAX_SUGGESTIONS)
}

// Swaps what was typed for [label], and says where the cursor should end up.
export function insertRow(text: string, start: number, cursor: number, label: string) {
  const name = `[${label}]`
  // Editing inside an existing [..]: its closing bracket is replaced too.
  const rest = text.slice(cursor)
  const after = text[start] === '[' && rest.startsWith(']') ? rest.slice(1) : rest
  return { text: text.slice(0, start) + name + after, cursor: start + name.length }
}
