import { useEffect, useRef } from 'react'
import ChatMessage from './ChatMessage'
import { useScrollToBottom } from '../../../../hooks/useScrollToBottom'
import { useScrollMemory } from '../../../../hooks/useScrollMemory'
import Spinner from '../../../../shared/Spinner'
import { CHAT_SUGGESTIONS } from '../../../../constants/chatSuggestions'
import { FETCH_FILINGS_TOOL } from '../../../../constants/chatTools'
import type { ChatMessage as ChatMessageType, ChatPart } from '../../../../hooks/useChat'

interface ChatTranscriptProps {
  tckr: string
  messages: ChatMessageType[]
  live: ChatPart[]
  busy: boolean
  onSuggest: (text: string) => void
}

function ChatTranscript({ tckr, messages, live, busy, onSuggest }: ChatTranscriptProps) {
  const { scrollRef, scrollToBottom } = useScrollToBottom()

  const scrollMemory = useScrollMemory('', scrollRef)

  // Sending a message jumps to the bottom once; streaming and returning to the tab never scroll.
  const seenCount = useRef(messages.length)
  const lastRole = messages[messages.length - 1]?.role
  useEffect(() => {
    if (lastRole === 'user' && messages.length > seenCount.current) scrollToBottom()
    seenCount.current = messages.length
  }, [messages.length, lastRole, scrollToBottom])

  if (messages.length === 0 && !busy) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-6 overflow-y-auto p-6">
        <div className="text-center">
          <span className="text-4xl text-secondary-deep">❄</span>
          <h2 className="mt-2 text-2xl font-semibold text-slate-800">Ask about {tckr}</h2>
        </div>
        <div className="flex w-full max-w-xl flex-col gap-2">
          {CHAT_SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => onSuggest(s)}
              className="cursor-pointer rounded-xl border border-secondary-ice px-4 py-2.5 text-left text-sm text-slate-600 transition-colors hover:bg-secondary-ice"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    )
  }

  // Waiting: nothing has streamed yet, or the last thing was a tool call still running.
  const lastPart = live[live.length - 1]
  const waiting = busy && (!lastPart || lastPart.kind === 'tool')
  const fetchingYears =
    lastPart?.kind === 'tool' && lastPart.tool === FETCH_FILINGS_TOOL && Array.isArray(lastPart.args.years)
      ? lastPart.args.years.join(', ')
      : null

  return (
    <div {...scrollMemory} className="flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 p-4">
        {messages.map((m, i) => (
          <div key={i} className="[contain-intrinsic-size:auto_200px] [content-visibility:auto]">
            <ChatMessage {...m} />
          </div>
        ))}
        {busy && live.length > 0 && <ChatMessage role="assistant" text="" parts={live} streaming />}
        {waiting && fetchingYears && (
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <Spinner /> Loading {fetchingYears} filings from SEC EDGAR… this can take a minute.
          </p>
        )}
        {waiting && !fetchingYears && <p className="animate-pulse text-sm text-slate-400">Thinking…</p>}
      </div>
    </div>
  )
}

export default ChatTranscript
