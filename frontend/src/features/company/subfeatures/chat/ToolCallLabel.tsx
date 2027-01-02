import { memo } from 'react'
import { TOOL_LABELS } from '../../../../constants/chatTools'
import type { ToolCall } from '../../../../hooks/useChat'

function ToolCallLabel({ tool, args }: ToolCall) {
  const detail = Object.values(args)
    .filter(Boolean)
    .map((value) => (Array.isArray(value) ? value.join(', ') : value))
    .join(' · ')
  return (
    <>
      <span className="font-medium text-slate-600">{TOOL_LABELS[tool] ?? tool}</span>
      {detail ? ` · ${detail}` : ''}
    </>
  )
}

export default memo(ToolCallLabel)
