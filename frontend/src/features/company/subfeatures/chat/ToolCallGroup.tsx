import { useState } from 'react'
import ToolCallLabel from './ToolCallLabel'
import Spinner from '../../../../shared/Spinner'
import type { ToolCall } from '../../../../hooks/useChat'

interface ToolCallGroupProps {
  calls: ToolCall[]
  active: boolean
}

// One run of back-to-back tool calls: shows the latest while running, a count once done.
function ToolCallGroup({ calls, active }: ToolCallGroupProps) {
  const [open, setOpen] = useState(false)
  const latest = calls[calls.length - 1]

  return (
    <div className="flex flex-col items-start gap-1.5 text-xs text-slate-500">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex max-w-full cursor-pointer items-center gap-2 rounded-lg border border-secondary-ice px-2.5 py-1.5 text-left transition-colors hover:bg-secondary-ice/50"
      >
        {active && <Spinner className="h-3 w-3 shrink-0" />}
        <span className="min-w-0 truncate">
          {active ? <ToolCallLabel {...latest} /> : `Used ${calls.length} ${calls.length === 1 ? 'tool' : 'tools'}`}
        </span>
        {active && <span className="shrink-0 text-slate-400">{calls.length}</span>}
        <span aria-hidden="true" className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}>
          ▾
        </span>
      </button>
      {open && (
        <ul className="ml-3 flex flex-col gap-1 border-l border-secondary-ice pl-3 break-words [overflow-wrap:anywhere]">
          {calls.map((call, i) => (
            <li key={i}>
              <ToolCallLabel {...call} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ToolCallGroup
