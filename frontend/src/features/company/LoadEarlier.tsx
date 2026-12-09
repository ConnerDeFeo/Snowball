import Button from '../../shared/Button'
import { MIN_YEAR } from '../../constants/years'

interface LoadEarlierProps {
  yearsLoaded: number[] // ascending
  noEarlier: boolean
  busy: boolean
  onLoad: (year: number) => void
}

// Shows which filing years are loaded and loads the year just before the oldest one.
function LoadEarlier({ yearsLoaded, noEarlier, busy, onLoad }: LoadEarlierProps) {
  if (yearsLoaded.length === 0) return null
  const oldest = yearsLoaded[0]
  const newest = yearsLoaded[yearsLoaded.length - 1]

  return (
    <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500">
      <span>
        Loaded {oldest}–{newest}
      </span>
      {!noEarlier && oldest > MIN_YEAR && (
        <Button variant="ghost" size="xs" disabled={busy} onClick={() => onLoad(oldest - 1)}>
          Load {oldest - 1}
        </Button>
      )}
    </div>
  )
}

export default LoadEarlier
