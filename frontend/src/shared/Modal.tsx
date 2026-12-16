import { useEffect } from 'react'

interface ModalProps {
  title: string
  onClose: () => void
  children: React.ReactNode
}

// A centered popup. Escape or a click outside it closes it.
function Modal({ title, onClose, children }: ModalProps) {
  useEffect(() => {
    function keyDown(e: KeyboardEvent) {
      // Already handled inside, e.g. to close a suggestion list.
      if (e.key === 'Escape' && !e.defaultPrevented) onClose()
    }
    window.addEventListener('keydown', keyDown)
    return () => window.removeEventListener('keydown', keyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/30 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-2xl rounded-xl bg-white p-5 shadow-xl">
        <h3 className="text-base font-semibold text-slate-800">{title}</h3>
        {children}
      </div>
    </div>
  )
}

export default Modal
