import { useEffect, useRef, useState } from 'react'
import { useMarket } from '../../hooks/useMarket'
import { MARKETS } from '../../constants/markets'
import JapanFlag from '../../shared/flags/JapanFlag'
import UsFlag from '../../shared/flags/UsFlag'

const FLAGS = { us: UsFlag, jp: JapanFlag }
const FLAG_CLASS = 'h-3.5 w-5 rounded-[2px] border border-slate-200'

// Flag chip; click opens a dropdown to switch between markets.
function MarketPicker() {
  const { market, setMarket } = useMarket()
  const [open, setOpen] = useState(false)
  const CurrentFlag = FLAGS[market]
  const rootRef = useRef<HTMLDivElement>(null)

  // A fixed backdrop would only cover the sidebar (it's translated), so listen on the document.
  useEffect(() => {
    if (!open) return
    const closeOutside = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        title="Market"
        aria-label="Market"
        aria-expanded={open}
        className="flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-slate-500 hover:bg-white/60"
      >
        <CurrentFlag className={FLAG_CLASS} />▾
      </button>
      {open && (
        <div className="absolute top-full right-0 z-20 mt-1 w-32 rounded-xl border border-secondary-ice bg-white p-1 shadow-lg">
          {MARKETS.map((m) => {
            const Flag = FLAGS[m.value]
            return (
              <button
                key={m.value}
                data-close
                onClick={() => {
                  setOpen(false)
                  setMarket(m.value)
                }}
                className={`flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-slate-700 hover:bg-secondary-ice ${
                  m.value === market ? 'bg-secondary-ice font-medium' : ''
                }`}
              >
                <Flag className={FLAG_CLASS} />
                {m.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MarketPicker
