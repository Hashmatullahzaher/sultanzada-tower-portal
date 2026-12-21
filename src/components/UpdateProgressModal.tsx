import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, HardHat, Trash2, X } from 'lucide-react'
import { useStore } from '@/store/useStore'
import { useBrand } from '@/content/branding'
import { useSession } from '@/lib/backend'
import { todayStr } from '@/lib/clock'
import { STAGES, stageIndexOf } from '@/lib/stages'
import { ImageField, TextField, Toggle, confirmDelete } from '@/admin/fields'
import type { ConstructionUpdate } from '@/data/types'

function monthTitle(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + ' update'
}

type Draft = Omit<ConstructionUpdate, 'id'>

// Post a new construction update (sets the progress customers see), or edit
// an existing one when `editing` is given.
export function UpdateProgressModal({ open, onClose, editing }: { open: boolean; onClose: () => void; editing?: ConstructionUpdate | null }) {
  const brand = useBrand()
  const mode = useSession((s) => s.mode)
  const activeProjectId = useStore((s) => s.activeProjectId)
  const all = useStore((s) => s.constructionUpdates)
  const { addConstructionUpdate, updateConstructionUpdate, deleteConstructionUpdate } = useStore()
  const [d, setD] = useState<Draft | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!open) return
    setSaved(false)
    if (editing) { const { id: _id, ...rest } = editing; void _id; setD(rest); return }
    const last = all.filter((u) => u.projectId === activeProjectId && u.published).sort((a, b) => b.date.localeCompare(a.date))[0]
    const date = todayStr()
    setD({
      projectId: activeProjectId, title: monthTitle(date), date,
      thumbnailUrl: last?.thumbnailUrl || brand.images.construction,
      description: '', projectProgress: last?.projectProgress ?? 0,
      milestone: last?.milestone ?? STAGES[0].en, published: true,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing?.id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (open) document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const set = (patch: Partial<Draft>) => setD((x) => (x ? { ...x, ...patch } : x))
  const pct = d?.projectProgress ?? 0
  const stage = stageIndexOf(d?.milestone)

  function save() {
    if (!d) return
    const clean = { ...d, projectProgress: Math.round(Math.min(100, Math.max(0, d.projectProgress))), title: d.title.trim() || monthTitle(d.date) }
    if (editing) updateConstructionUpdate(editing.id, clean)
    else addConstructionUpdate(clean)
    setSaved(true)
    setTimeout(onClose, 1100)
  }

  return (
    <AnimatePresence>
      {open && d && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="upd-title">
          <motion.div className="absolute inset-0 bg-[#081226]/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-float"
            initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          >
            {/* Header with live progress */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#0b1a3f] to-[#122452] px-6 py-5 text-white">
              <button onClick={onClose} aria-label="Close" className="absolute end-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X className="h-4 w-4" /></button>
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#d4af37] text-[#0b1a3f]"><HardHat className="h-5 w-5" /></span>
                <div>
                  <h2 id="upd-title" className="font-display text-xl font-bold">{editing ? 'Edit progress update' : 'Update construction progress'}</h2>
                  <p className="text-xs text-white/70">{brand.brandName} · customers see the newest published update</p>
                </div>
              </div>
              <div className="mt-5 flex items-end justify-between gap-4">
                <div className="font-display text-5xl font-black tabular-nums">{Math.round(pct)}<span className="text-2xl text-[#e5c16f]">%</span></div>
                <div className="text-end text-xs text-white/70">Current stage<div className="text-sm font-bold text-[#f0d48c]">{STAGES[stage].en} · <span className="font-fa">{STAGES[stage].fa}</span></div></div>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/15">
                <motion.div className="h-full rounded-full bg-gradient-to-r from-[#c89c4d] to-[#f0d48c]" animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
              </div>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div>
                <label htmlFor="upd-pct" className="label">Overall progress</label>
                <div className="flex items-center gap-4">
                  <input id="upd-pct" type="range" min={0} max={100} step={1} value={pct} onChange={(e) => set({ projectProgress: Number(e.target.value) })} className="h-2 flex-1 cursor-pointer accent-[#a68239]" />
                  <div className="flex items-center gap-1">
                    <input aria-label="Overall progress in percent" type="number" min={0} max={100} value={Math.round(pct)} onChange={(e) => set({ projectProgress: Number(e.target.value) })} className="input w-20 text-center font-bold" />
                    <span className="text-sm font-bold text-ink-500">%</span>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[10, 25, 50, 75, 90, 100].map((v) => (
                    <button key={v} type="button" onClick={() => set({ projectProgress: v })} className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition ${Math.round(pct) === v ? 'border-[#a68239] bg-[#fbf6e9] text-[#8d6722]' : 'border-ink-100 text-ink-500 hover:bg-ink-50'}`}>{v}%</button>
                  ))}
                </div>
              </div>

              <div>
                <div className="label">Current stage</div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {STAGES.map((s, i) => {
                    const active = i === stage
                    const done = i < stage
                    return (
                      <button key={s.en} type="button" onClick={() => set({ milestone: s.en })} aria-pressed={active}
                        className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-center transition ${active ? 'border-[#a68239] bg-[#fbf6e9] ring-2 ring-[#e5c16f]' : 'border-ink-100 hover:bg-ink-50'}`}>
                        <span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold ${done ? 'bg-emerald-500 text-white' : active ? 'bg-[#a68239] text-white' : 'bg-ink-100 text-ink-500'}`}>{done ? <Check className="h-3.5 w-3.5" /> : i + 1}</span>
                        <span className="text-xs font-bold text-[#14233b]">{s.en}</span>
                        <span className="font-fa text-[10px] text-ink-400">{s.fa}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-[1fr_260px]">
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField label="Title" value={d.title} onChange={(v) => set({ title: v })} />
                    <TextField label="Date" type="date" value={d.date} onChange={(v) => set({ date: v })} />
                  </div>
                  <TextField label="What happened on site" multiline value={d.description} onChange={(v) => set({ description: v })} placeholder="For example: the 14th floor slab was poured and facade stone work started on the north side." />
                  <TextField label="Video web address (optional)" type="url" value={d.videoUrl} onChange={(v) => set({ videoUrl: v || undefined })} hint="A direct link to an MP4 file." />
                  <Toggle label="Publish to customers" checked={d.published} onChange={(v) => set({ published: v })} hint="Turn off to save it as a draft that customers don't see." />
                </div>
                <ImageField label="Site photo" folder="construction" value={d.thumbnailUrl} onChange={(url) => set({ thumbnailUrl: url })} allowClear={false} aspect="aspect-[4/3]" />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 bg-[#fafbfe] px-6 py-4">
              <div className="text-xs text-ink-500">
                {editing
                  ? <button type="button" className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:underline" onClick={() => { if (confirmDelete(`the update “${editing.title}”`)) { deleteConstructionUpdate(editing.id); onClose() } }}><Trash2 className="h-3.5 w-3.5" /> Delete this update</button>
                  : mode === 'demo' ? 'Demo: the change shows straight away but is not saved.' : mode === 'admin' ? 'Saved to the database when you press Save.' : null}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={onClose} className="btn-ghost px-4 py-2">Cancel</button>
                <button type="button" onClick={save} disabled={saved} className="btn inline-flex items-center gap-2 bg-gradient-to-r from-[#c89c4d] to-[#a68239] px-5 py-2 font-bold text-white shadow-soft hover:from-[#b58a3a] hover:to-[#8d6722] disabled:opacity-90">
                  {saved ? <><Check className="h-4 w-4" /> Saved</> : editing ? 'Save changes' : d.published ? 'Publish update' : 'Save draft'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
