import { useCallback, useEffect, useRef, useState } from 'react'
import * as ReviewService from '../services/ReviewService'
import { errorMessage } from '../services/API'
import { quotedPrompt } from './quotedPrompt'
import { reviewSessionKey } from '../constants/storageKeys'
import { REVIEW_PATH } from '../constants/chat'
import type { ChatEffort, ChatModel } from '../constants/chatModels'

// One piece of an assistant turn, in the order it happened.
export type ChatPart =
  | { kind: 'text'; text: string }
  | { kind: 'tool'; tool: string; args: Record<string, unknown> }

export interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
  quote?: string
  parts?: ChatPart[]
  isError?: boolean
}

export type ToolCall = Omit<Extract<ChatPart, { kind: 'tool' }>, 'kind'>

interface UseChatOptions {
  tckr: string
  model: ChatModel
  effort: ChatEffort
  reviewPath?: string
}

export function useChat({ tckr, model, effort, reviewPath = REVIEW_PATH }: UseChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [live, setLive] = useState<ChatPart[]>([])
  const liveRef = useRef<ChatPart[]>([]) // latest live parts, readable from the stream callback
  const [busy, setBusy] = useState(false)
  const [quote, setQuote] = useState<string | null>(null) // answer text the next message replies to
  const abortRef = useRef<AbortController | null>(null)

  const frameRef = useRef(0) // pending rAF for a coalesced token update

  // Immediate update; also cancels any pending coalesced one so it can't overwrite this.
  const updateLive = useCallback((next: ChatPart[]) => {
    cancelAnimationFrame(frameRef.current)
    frameRef.current = 0
    liveRef.current = next
    setLive(next)
  }, [])

  // Token updates: liveRef is current right away, but React renders at most once per frame.
  const updateLiveSoon = useCallback((next: ChatPart[]) => {
    liveRef.current = next
    if (frameRef.current) return
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0
      setLive(liveRef.current)
    })
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets the transcript when the ticker changes
    setMessages([])
    setQuote(null)
    updateLive([])
    // The blank transcript means a fresh chat: drop the stored session (also runs on page load).
    sessionStorage.removeItem(reviewSessionKey(reviewPath, tckr))
  }, [tckr, reviewPath, updateLive])

  const send = useCallback(
    async (text: string) => {
      setMessages((prev) => [...prev, { role: 'user', text, ...(quote && { quote }) }])
      setQuote(null)
      updateLive([])
      setBusy(true)

      const key = reviewSessionKey(reviewPath, tckr)
      const sessionId = sessionStorage.getItem(key) ?? undefined

      // Commits the in-flight turn as a message and clears it.
      const commit = (answer: string, extra?: ChatMessage) => {
        const parts = liveRef.current
        setMessages((prev) => [
          ...prev,
          ...(parts.length > 0 || answer ? [{ role: 'assistant' as const, text: answer, parts }] : []),
          ...(extra ? [extra] : []),
        ])
        updateLive([])
      }

      const controller = new AbortController()
      abortRef.current = controller

      try {
        await ReviewService.streamReview(reviewPath, tckr, {
          user_text: quotedPrompt(text, quote),
          model,
          effort,
          ...(sessionId && { session_id: sessionId }),
        }, (frame) => {
          if (frame.type === 'token') {
            const parts = liveRef.current
            const last = parts[parts.length - 1]
            updateLiveSoon(
              last?.kind === 'text'
                ? [...parts.slice(0, -1), { kind: 'text', text: last.text + frame.text }]
                : [...parts, { kind: 'text', text: frame.text }],
            )
          } else if (frame.type === 'progress') {
            updateLive([...liveRef.current, { kind: 'tool', tool: frame.tool, args: frame.args }])
          } else if (frame.type === 'result') {
            if (frame.session_id) sessionStorage.setItem(key, frame.session_id)
            if (liveRef.current.length === 0) updateLive([{ kind: 'text', text: frame.answer }])
            commit(frame.answer)
          } else if (frame.type === 'error') {
            commit('', { role: 'assistant', text: frame.detail, isError: true })
          }
        }, controller.signal)
        if (controller.signal.aborted) {
          commit('', { role: 'assistant', text: 'Stopped.', isError: true })
        }
      } catch (err) {
        const detail = errorMessage(err, 'Failed to reach the review agent')
        commit('', { role: 'assistant', text: detail, isError: true })
      } finally {
        setBusy(false)
      }
    },
    [tckr, model, effort, reviewPath, quote, updateLive, updateLiveSoon],
  )

  const stop = useCallback(() => abortRef.current?.abort(), [])

  const reset = useCallback(() => {
    sessionStorage.removeItem(reviewSessionKey(reviewPath, tckr))
    setMessages([])
    setQuote(null)
    updateLive([])
  }, [tckr, reviewPath, updateLive])

  return { messages, live, busy, quote, setQuote, send, stop, reset }
}
