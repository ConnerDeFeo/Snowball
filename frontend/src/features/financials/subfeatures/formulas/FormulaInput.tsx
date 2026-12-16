import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import TextInput from '../../../../shared/TextInput'
import RowSuggestions from './RowSuggestions'
import { currentQuery, insertRow, matchRows } from './formulaQuery'
import { rowOptions, type RowOption } from './rowOptions'
import type { MergedStatements } from './mergedStatements'
import type { RowRef } from '../../../../services/types/FormulasTypes'

interface FormulaInputProps {
  value: string
  onChange: (value: string) => void
  onPick: (name: string, ref: RowRef) => void
  statements: MergedStatements
}

// The formula box, suggesting row names as you type.
function FormulaInput({ value, onChange, onPick, statements }: FormulaInputProps) {
  const input = useRef<HTMLInputElement>(null)
  const nextCursor = useRef<number | null>(null)
  const [cursor, setCursor] = useState(0)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const options = useMemo(() => rowOptions(statements), [statements])
  const found = open ? currentQuery(value, cursor) : null
  const matches = found ? matchRows(options, found.query) : []

  // After an insert, put the cursor just past the new name.
  useLayoutEffect(() => {
    if (nextCursor.current === null) return
    input.current?.setSelectionRange(nextCursor.current, nextCursor.current)
    nextCursor.current = null
  }, [value])

  function type(text: string) {
    onChange(text)
    setCursor(input.current?.selectionStart ?? text.length)
    setActive(0)
    setOpen(true)
  }

  function pick(option: RowOption) {
    if (!found) return
    const next = insertRow(value, found.start, cursor, option.name)
    nextCursor.current = next.cursor
    onChange(next.text)
    onPick(option.name, option.ref)
    setCursor(next.cursor)
    setOpen(false)
  }

  function keyDown(e: React.KeyboardEvent) {
    if (matches.length === 0) return
    if (e.key === 'ArrowDown') setActive((active + 1) % matches.length)
    else if (e.key === 'ArrowUp') setActive((active - 1 + matches.length) % matches.length)
    else if (e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) pick(matches[active])
    else if (e.key === 'Escape') setOpen(false)
    else return
    e.preventDefault()
  }

  return (
    <div className="relative">
      <TextInput
        inputRef={input}
        value={value}
        onChange={type}
        onKeyDown={keyDown}
        onSelect={(e) => setCursor(e.currentTarget.selectionStart ?? 0)}
        onBlur={() => setOpen(false)}
        placeholder="Formula: start typing a row name, e.g. revenue"
      />
      {matches.length > 0 && <RowSuggestions options={matches} active={active} onPick={pick} />}
    </div>
  )
}

export default FormulaInput
