import { useRef } from 'react'
import { useChat } from './useChat'
import { useChatDraft } from './useChatDraft'
import { useChatModel } from './useChatModel'
import { useSlashToChat } from './useSlashToChat'
import type { CompanyView } from '../constants/companyViews'

interface UseChatPanelOptions {
  tckr: string
  view: CompanyView
  setView: (view: CompanyView) => void
  reviewPath?: string
}

// Everything a page's chat tab needs, held above the view so it survives switching tabs.
export function useChatPanel({ tckr, view, setView, reviewPath }: UseChatPanelOptions) {
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const { model, setModel, effort, setEffort } = useChatModel()
  const chat = useChat({ tckr, model, effort, reviewPath })
  const draft = useChatDraft()

  useSlashToChat(() => {
    if (view !== 'chat') setView('chat')
    requestAnimationFrame(() => inputRef.current?.focus())
  })

  return { tckr, chat, draft, inputRef, model, setModel, effort, setEffort }
}

export type ChatPanel = ReturnType<typeof useChatPanel>
