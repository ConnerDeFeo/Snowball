import { LABEL_BRACKET, LABEL_CLAUSE_BREAK, LABEL_FIGURE } from '../../constants/statements'

// Drops the amounts and share counts some labels carry. In a combined table they
// come from the newest filing only, so they'd be wrong for the older columns.
export function trimLabel(label: string): string {
  const unbracketed = label.replace(LABEL_BRACKET, (match, inner) => (LABEL_FIGURE.test(inner) ? '' : match))
  const clauses = unbracketed.split(LABEL_CLAUSE_BREAK)
  // The first clause is the line's name, so it is always kept.
  const cut = clauses.findIndex((clause, i) => i > 0 && LABEL_FIGURE.test(clause))
  if (cut === -1) return unbracketed
  const net = /^net\b/i.test(clauses[cut]) ? ', net' : ''
  return clauses.slice(0, cut).join(', ') + net
}
