import ChatTranscript from './ChatTranscript'
import ChatComposer from './ChatComposer'
import ReplyButton from './ReplyButton'
import type { ChatPanel } from '../../../../hooks/useChatPanel'

function ChatView({ panel }: { panel: ChatPanel }) {
  const { tckr, chat, draft, inputRef, model, setModel, effort, setEffort } = panel

  return (
    <div className="flex h-full flex-col">
      <ChatTranscript
        tckr={tckr}
        messages={chat.messages}
        live={chat.live}
        busy={chat.busy}
        onSuggest={chat.send}
      />
      <ReplyButton
        onReply={(text) => {
          chat.setQuote(text)
          inputRef.current?.focus()
        }}
      />
      <ChatComposer
        busy={chat.busy}
        draft={draft}
        onSend={chat.send}
        onStop={chat.stop}
        quote={chat.quote}
        onRemoveQuote={() => chat.setQuote(null)}
        inputRef={inputRef}
        model={model}
        onModelChange={setModel}
        effort={effort}
        onEffortChange={setEffort}
        onNewChat={chat.messages.length > 0 ? chat.reset : undefined}
      />
    </div>
  )
}

export default ChatView
