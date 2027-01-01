export interface ErrorFrame {
  type: 'error'
  detail: string
}

export type DocumentsFrame =
  | { type: 'start'; total: number; counts: Record<string, number> }
  | { type: 'progress'; completed: number; total: number; form: string; filing_date: string }
  | { type: 'done'; ticker: string }
  | ErrorFrame
