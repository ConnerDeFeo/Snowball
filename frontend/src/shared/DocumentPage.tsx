import { useEffect, useRef } from 'react'
import Button from './Button'
import Card from './Card'
import Markdown from './Markdown'

interface DocumentPageProps {
  title: string
  onBack: () => void
  markdown: string
  loading: boolean
  error: string | null
  emptyText: string
  scrollTop: React.MutableRefObject<number>
}

// Full-page document: Back button on top, body scrolls below. Scroll position is saved in scrollTop.
function DocumentPage({ title, onBack, markdown, loading, error, emptyText, scrollTop }: DocumentPageProps) {
  const bodyRef = useRef<HTMLDivElement>(null)

  // The document is refetched on return, so restore scroll once its content is there.
  useEffect(() => {
    if (!loading && bodyRef.current) bodyRef.current.scrollTop = scrollTop.current
  }, [loading, scrollTop])

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack}>← Back</Button>
        <h2 className="text-lg font-semibold text-secondary-deep">{title}</h2>
      </div>
      <div ref={bodyRef} onScroll={(e) => { scrollTop.current = e.currentTarget.scrollTop }} className="min-h-0 flex-1 overflow-y-auto">
        <Card className="min-w-0">
          {loading && <div className="h-64 animate-pulse rounded-xl bg-secondary-ice" />}
          {error && <p className="text-sm text-red-600">{error}</p>}
          {!loading && !error && (markdown ? <Markdown>{markdown}</Markdown> : <p className="text-sm text-slate-500">{emptyText}</p>)}
        </Card>
      </div>
    </div>
  )
}

export default DocumentPage
