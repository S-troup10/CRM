import { useEffect } from 'react'
import { cn } from '../../lib/utils'

interface DrawerProps {
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
  actions?: React.ReactNode
}

const Drawer = ({ open, title, onClose, children, actions }: DrawerProps) => {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 transition-opacity duration-200',
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
      )}
    >
      <div
        className={cn(
          'absolute inset-0 bg-black/70 transition-opacity duration-200',
          open ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
      />
      <div
        className={cn(
          'absolute right-0 top-0 h-full w-full max-w-2xl transform transition-transform duration-300',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex h-full flex-col border-l border-white/15 bg-[#151515] shadow-panel">
          <div className="flex items-center justify-between border-b border-white/15 px-6 py-5">
            <div>
              <p className="kicker">Editor</p>
              <h2 className="font-display text-2xl text-white">{title}</h2>
            </div>
            <button
              className="rounded-full border border-white/20 px-3 py-2 text-xs uppercase tracking-widest text-white/70 hover:border-accent/60 hover:text-accent"
              onClick={onClose}
            >
              Close
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
          {actions ? (
            <div className="border-t border-white/15 px-6 py-4">{actions}</div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default Drawer
