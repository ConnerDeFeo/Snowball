import { useState } from 'react'
import type { useChatDraft } from '../../../../hooks/useChatDraft'
import ModelPicker from './ModelPicker'
import QuotePreview from './QuotePreview'
import Button from '../../../../shared/Button'
import { CHAT_DISCLOSURE } from '../../../../constants/chat'
import type { ChatEffort, ChatModel } from '../../../../constants/chatModels'

interface ChatComposerProps {
  busy: boolean
  draft: ReturnType<typeof useChatDraft>
  onSend: (text: string) => void
  onStop: () => void
  quote: string | null
  onRemoveQuote: () => void
  inputRef: React.RefObject<HTMLTextAreaElement | null>
  model: ChatModel
  onModelChange: (model: ChatModel) => void
  effort: ChatEffort
  onEffortChange: (effort: ChatEffort) => void
  onNewChat?: () => void // omitted when there is nothing to reset
}

function ChatComposer({ busy, draft, onSend, onStop, quote, onRemoveQuote, inputRef, model, onModelChange, effort, onEffortChange, onNewChat }: ChatComposerProps) {
  const [text, setText] = useState(draft.get)

  function update(value: string) {
    draft.set(value)
    setText(value)
  }

  function submit() {
    const trimmed = text.trim()
    if (!trimmed || busy) return
    onSend(trimmed)
    update('')
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl p-3 pb-2">
      <div className="rounded-2xl border border-secondary-ice bg-primary px-3 py-2 focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/30">
        {quote && (
          <div className="py-1">
            <QuotePreview quote={quote} onRemove={onRemoveQuote} />
          </div>
        )}
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={text}
            onChange={(e) => update(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder="Ask Snowball…  ( / to focus )"
            className="field-sizing-content max-h-40 flex-1 resize-none bg-transparent py-1 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={busy ? onStop : submit}
            disabled={!busy && !text.trim()}
            title={busy ? 'Stop' : 'Send'}
            className="h-8 w-8 cursor-pointer rounded-full bg-secondary text-white hover:bg-secondary-deep disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? '■' : '↑'}
          </button>
        </div>
      </div>

      <div className="mt-1.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="flex justify-start">
          {onNewChat && (
            <Button variant="subtle" size="xs" onClick={onNewChat} disabled={busy}>
              New chat
            </Button>
          )}
        </div>
        <p className="text-center text-xs text-slate-400">{CHAT_DISCLOSURE}</p>
        <div className="flex justify-end">
          <ModelPicker
            model={model}
            effort={effort}
            onModelChange={onModelChange}
            onEffortChange={onEffortChange}
            disabled={busy}
          />
        </div>
      </div>
    </div>
  )
}

export default ChatComposer
