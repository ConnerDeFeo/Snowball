import { FORMULA_TOKEN } from '../../../../constants/formulas'

type Token = { kind: 'num'; value: number } | { kind: 'ref'; name: string } | { kind: 'op'; op: string }

// Looks up a [row name] for one column; null when that figure is missing.
type Lookup = (name: string) => number | null
type Evaluate = (lookup: Lookup) => number | null
type Operation = (a: number, b: number) => number | null

export type Parsed = { names: string[]; evaluate: Evaluate } | { error: string }

const ADD_OPS: Record<string, Operation> = { '+': (a, b) => a + b, '-': (a, b) => a - b }
const MUL_OPS: Record<string, Operation> = { '*': (a, b) => a * b, '/': (a, b) => (b === 0 ? null : a / b) }

function tokenize(text: string): Token[] | string {
  const tokens: Token[] = []
  let pos = 0
  while (text.slice(pos).trim() !== '') {
    FORMULA_TOKEN.lastIndex = pos
    const m = FORMULA_TOKEN.exec(text)
    if (!m) return `Can't read "${text.slice(pos).trim().slice(0, 12)}"`
    if (m[1] !== undefined) tokens.push({ kind: 'num', value: Number(m[1]) })
    else if (m[2] !== undefined) tokens.push({ kind: 'ref', name: m[2].trim() })
    else tokens.push({ kind: 'op', op: m[3] })
    pos = FORMULA_TOKEN.lastIndex
  }
  return tokens
}

// Turns "([A] - [B]) / [C]" into a function that works out one column's result.
// A null from the lookup, or dividing by zero, gives null (shown as blank).
export function parseFormula(text: string): Parsed {
  const result = tokenize(text)
  if (typeof result === 'string') return { error: result }
  const tokens: Token[] = result
  if (tokens.length === 0) return { error: 'Enter a formula' }

  const names: string[] = []
  let i = 0

  function factor(): Evaluate {
    const t = tokens[i++]
    if (!t) throw new Error('The formula ends too early')
    if (t.kind === 'num') return () => t.value
    if (t.kind === 'ref') {
      names.push(t.name)
      return (lookup) => lookup(t.name)
    }
    if (t.op === '-') {
      const inner = factor()
      return (lookup) => {
        const v = inner(lookup)
        return v === null ? null : -v
      }
    }
    if (t.op === '(') {
      const inner = expr()
      const close = tokens[i++]
      if (close?.kind !== 'op' || close.op !== ')') throw new Error('Missing a closing )')
      return inner
    }
    throw new Error(`Unexpected "${t.op}"`)
  }

  // Left to right chain of one precedence level: a + b - c, or a * b / c.
  function chain(next: () => Evaluate, ops: Record<string, Operation>): Evaluate {
    let left = next()
    for (;;) {
      const t = tokens[i]
      if (t?.kind !== 'op' || !(t.op in ops)) return left
      i++
      const apply = ops[t.op]
      const a = left
      const b = next()
      left = (lookup) => {
        const x = a(lookup)
        const y = b(lookup)
        return x === null || y === null ? null : apply(x, y)
      }
    }
  }

  const term = () => chain(factor, MUL_OPS)
  function expr(): Evaluate {
    return chain(term, ADD_OPS)
  }

  try {
    const evaluate = expr()
    if (i < tokens.length) throw new Error('Unexpected text after the formula')
    return { names, evaluate }
  } catch (err) {
    return { error: (err as Error).message }
  }
}
