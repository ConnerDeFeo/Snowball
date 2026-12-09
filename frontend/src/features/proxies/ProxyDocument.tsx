import DocumentPage from '../../shared/DocumentPage'
import { useProxy } from '../../hooks/useProxy'
import type { DocSelection } from '../../hooks/useDocSelection'
import type { ProxyFiling } from '../../services/types/ProxyTypes'

function ProxyDocument({ tckr, filing, selection }: { tckr: string; filing: ProxyFiling; selection: DocSelection }) {
  const { markdown, error, loading } = useProxy(tckr, filing.id)

  return (
    <DocumentPage
      title={`${filing.form} · ${filing.filing_date}`}
      onBack={selection.back}
      markdown={markdown}
      loading={loading}
      error={error}
      emptyText="This proxy statement has no text."
      scrollTop={selection.scrollTop}
    />
  )
}

export default ProxyDocument
