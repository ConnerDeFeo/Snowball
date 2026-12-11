import DocumentPage from './DocumentPage'
import { useDocBody } from '../hooks/useDocBody'
import type { LoadDocBody } from '../hooks/useDocBody'
import type { DocSelection } from '../hooks/useDocSelection'

interface FilingDocumentProps {
  tckr: string
  id: string
  title: string
  emptyText: string
  errorText: string
  load: LoadDocBody
  selection: DocSelection
}

// One selected filing: fetches its body and shows it full page.
function FilingDocument({ tckr, id, title, emptyText, errorText, load, selection }: FilingDocumentProps) {
  const body = useDocBody(tckr, id, load, errorText)

  return <DocumentPage {...body} title={title} onBack={selection.back} emptyText={emptyText} scrollTop={selection.scrollTop} />
}

export default FilingDocument
