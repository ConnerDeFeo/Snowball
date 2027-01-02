import { createPortal } from 'react-dom'
import { useQuoteSelection } from '../../../../hooks/useQuoteSelection'

// Floats under highlighted answer text. Portaled so a message can't clip it.
function ReplyButton({ onReply }: { onReply: (text: string) => void }) {
  const { quoteSelection, clear } = useQuoteSelection()
  if (!quoteSelection) return null
  const { text, top, left } = quoteSelection

  return createPortal(
    <button
      type="button"
      // preventDefault keeps the highlight, so the click lands before the button hides.
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => {
        clear() // before onReply: clearing after it focuses the input can drop the cursor
        onReply(text)
      }}
      style={{ top: Math.min(top + 6, window.innerHeight - 40), left }}
      className="fixed z-30 -translate-x-1/2 cursor-pointer rounded-full border border-secondary-ice bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-lg hover:bg-secondary-ice"
    >
      ↩ Reply
    </button>,
    document.body,
  )
}

export default ReplyButton
