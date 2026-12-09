import DocumentPage from '../../shared/DocumentPage'
import { useAmendment } from '../../hooks/useAmendment'
import type { DocSelection } from '../../hooks/useDocSelection'
import type { AmendmentFiling } from '../../services/types/AmendmentsTypes'

function AmendmentDocument({ tckr, filing, selection }: { tckr: string; filing: AmendmentFiling; selection: DocSelection }) {
  const { markdown, error, loading } = useAmendment(tckr, filing.id)

  return (
    <DocumentPage
      title={`${filing.form} · ${filing.filing_date}`}
      onBack={selection.back}
      markdown={markdown}
      loading={loading}
      error={error}
      emptyText="This amendment has no text."
      scrollTop={selection.scrollTop}
    />
  )
}

export default AmendmentDocument
