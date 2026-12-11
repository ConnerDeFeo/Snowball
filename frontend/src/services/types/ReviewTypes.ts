import type { ChatEffort, ChatModel } from '../../constants/chatModels'

export interface ReviewRequest {
  user_text: string
  session_id?: string
  model?: ChatModel
  effort?: ChatEffort
}

export type ReviewFrame =
  | { type: 'start' }
  | { type: 'token'; text: string }
  | { type: 'progress'; tool: string; args: Record<string, unknown> }
  | { type: 'result'; answer: string; session_id?: string }
  | { type: 'error'; detail: string }
