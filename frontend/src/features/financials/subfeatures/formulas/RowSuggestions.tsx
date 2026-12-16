import { createPortal } from 'react-dom'
import { useBoxAbove } from './useBoxAbove'
import type { RowOption } from './rowOptions'

interface RowSuggestionsProps {
  options: RowOption[]
  active: number
  onPick: (option: RowOption) => void
  // The list opens above this element.
  anchor: React.RefObject<HTMLElement | null>
}

function RowSuggestions({ options, active, onPick, anchor }: RowSuggestionsProps) {
  const style = useBoxAbove(anchor)
  return createPortal(
    <ul style={style} className="fixed z-30 overflow-y-auto rounded-lg border border-secondary-ice bg-white py-1 shadow-lg">
      {options.map((option, i) => (
        <li
          key={option.key}
          // preventDefault keeps the input focused, so the click lands before it blurs.
          onMouseDown={(e) => {
            e.preventDefault()
            onPick(option)
          }}
          className={`cursor-pointer px-4 py-1.5 text-sm text-slate-700 hover:bg-secondary-ice ${i === active ? 'bg-secondary-ice' : ''}`}
        >
          {option.text}
        </li>
      ))}
    </ul>,
    document.body,
  )
}

export default RowSuggestions
