import type { RowOption } from './rowOptions'

interface RowSuggestionsProps {
  options: RowOption[]
  active: number
  onPick: (option: RowOption) => void
}

function RowSuggestions({ options, active, onPick }: RowSuggestionsProps) {
  return (
    <ul className="absolute bottom-full z-10 mb-1 max-h-72 w-full overflow-y-auto rounded-lg border border-secondary-ice bg-white py-1 shadow-lg">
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
    </ul>
  )
}

export default RowSuggestions
