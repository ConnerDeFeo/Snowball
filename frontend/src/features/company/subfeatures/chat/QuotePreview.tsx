interface QuotePreviewProps {
  quote: string
  onRemove?: () => void
}

function QuotePreview({ quote, onRemove }: QuotePreviewProps) {
  return (
    <div className="flex items-start gap-2">
      <p className="line-clamp-3 min-w-0 flex-1 whitespace-pre-line border-l-2 border-secondary pl-2 text-xs text-slate-500 [overflow-wrap:anywhere]">
        {quote}
      </p>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          title="Remove quote"
          aria-label="Remove quote"
          className="cursor-pointer text-slate-400 hover:text-slate-700"
        >
          ×
        </button>
      )}
    </div>
  )
}

export default QuotePreview
