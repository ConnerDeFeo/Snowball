import RunBanner from './RunBanner'
import { useScrollMemory } from '../../hooks/useScrollMemory'
import type { FetchState } from '../../hooks/filingsFetchReducer'

interface ViewFrameProps {
  state: FetchState
  fill?: boolean // the child manages its own scrolling
  children: React.ReactNode
}

// A company tab: filings-download progress on top, the view below.
function ViewFrame({ state, fill, children }: ViewFrameProps) {
  const scrollMemory = useScrollMemory()
  const banner = (
    <div className="mb-4 empty:hidden">
      <RunBanner state={state} />
    </div>
  )

  if (fill) {
    return (
      <div className="flex h-full flex-col p-6">
        {banner}
        <div className="min-h-0 flex-1">{children}</div>
      </div>
    )
  }

  return (
    <div {...scrollMemory} className="h-full overflow-y-auto p-6">
      {banner}
      {children}
    </div>
  )
}

export default ViewFrame
