import { useState } from 'react'
import Sidebar from '../../features/sidebar/Sidebar'

interface AppShellProps {
  controls?: React.ReactNode
  onEditChecklist?: () => void
  editingChecklist?: boolean
  children: React.ReactNode
}

const isDesktop = () => window.matchMedia('(min-width: 1024px)').matches

// Left control panel + main area. On small screens the panel is an off-canvas drawer.
function AppShell({ controls, onEditChecklist, editingChecklist, children }: AppShellProps) {
  const [open, setOpen] = useState(isDesktop)

  // Close the drawer after navigating (links, or anything marked data-close).
  function handleSidebarClick(e: React.MouseEvent) {
    if (!isDesktop() && (e.target as HTMLElement).closest('a, [data-close]')) setOpen(false)
  }

  return (
    <div className="flex h-screen bg-primary">
      {open && <div className="fixed inset-0 z-20 bg-slate-900/30 lg:hidden" onClick={() => setOpen(false)} />}
      <aside
        onClick={handleSidebarClick}
        className={`fixed inset-y-0 left-0 z-30 w-56 shrink-0 transition-transform lg:static ${
          open ? 'translate-x-0' : '-translate-x-full lg:hidden'
        }`}
      >
        <Sidebar onEditChecklist={onEditChecklist} editingChecklist={editingChecklist} onClose={() => setOpen(false)}>
          {controls}
        </Sidebar>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        {!open && (
          <div className="flex h-12 shrink-0 items-center px-3">
            <button onClick={() => setOpen(true)} className="cursor-pointer rounded-lg px-2 py-1 text-xl text-secondary-deep hover:bg-secondary-ice" aria-label="Open menu">
              ❄
            </button>
          </div>
        )}
        <main className="min-h-0 flex-1">{children}</main>
      </div>
    </div>
  )
}

export default AppShell
