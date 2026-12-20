import { AlertTriangle, Check, Loader2, RotateCw } from 'lucide-react'
import { retrySave, useSession } from '@/lib/backend'

// Bottom-corner badge. Admin: shows whether changes reached the database.
// Demo: reminds that nothing is saved.
export function SaveIndicator() {
  const mode = useSession((s) => s.mode)
  const state = useSession((s) => s.saveState)
  const error = useSession((s) => s.saveError)

  if (mode === 'demo') {
    return (
      <div className="pointer-events-none fixed bottom-3 start-3 z-[60] rounded-full bg-[#081426]/90 px-3 py-1.5 text-xs font-semibold text-white shadow-lg">
        Demo · sample data, nothing is saved
      </div>
    )
  }
  if (mode !== 'admin' || state === 'idle') return null

  return (
    <div role="status" className="fixed bottom-3 start-3 z-[60] flex max-w-[90vw] items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-lg ring-1 ring-ink-100">
      {state === 'saving' && <><Loader2 className="h-3.5 w-3.5 animate-spin text-ink-500" /> <span className="text-ink-600">Saving…</span></>}
      {state === 'saved' && <><Check className="h-3.5 w-3.5 text-emerald-600" /> <span className="text-emerald-700">All changes saved</span></>}
      {state === 'error' && (
        <>
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
          <span className="truncate text-rose-700" title={error ?? ''}>Not saved: {error}</span>
          <button onClick={retrySave} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-rose-700 hover:bg-rose-100">
            <RotateCw className="h-3 w-3" /> Retry
          </button>
        </>
      )}
    </div>
  )
}
