import Card from '../../shared/Card'
import Markdown from '../../shared/Markdown'
import { useAmendment } from '../../hooks/useAmendment'

function AmendmentDocument({ tckr, id }: { tckr: string; id: string }) {
  const { markdown, error, loading } = useAmendment(tckr, id)

  return (
    <Card className="min-w-0">
      {loading && <div className="h-64 animate-pulse rounded-xl bg-secondary-ice" />}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!loading && !error && (markdown ? <Markdown>{markdown}</Markdown> : <p className="text-sm text-slate-500">This amendment has no text.</p>)}
    </Card>
  )
}

export default AmendmentDocument
