import { useId, useRef, useState, type ReactNode } from 'react'
import { ImagePlus, Link2, Loader2, Trash2 } from 'lucide-react'
import { uploadImage } from '@/lib/backend'

export function Section({ title, hint, actions, children }: { title: string; hint?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-[#e2e6ec] bg-white shadow-[0_1px_3px_rgba(11,26,63,.06)]">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#eef1f5] px-5 py-4">
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold text-[#14233b]">{title}</h2>
          {hint && <p className="mt-0.5 max-w-3xl text-sm text-ink-500">{hint}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </header>
      <div className="p-5">{children}</div>
    </section>
  )
}

export function Grid({ children, cols = 2 }: { children: ReactNode; cols?: 1 | 2 | 3 | 4 }) {
  const c = { 1: 'sm:grid-cols-1', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' }[cols]
  return <div className={`grid gap-4 ${c}`}>{children}</div>
}

interface TextProps {
  label: string
  value: string | number | undefined
  onChange: (v: string) => void
  type?: 'text' | 'number' | 'date' | 'email' | 'tel' | 'url'
  rtl?: boolean
  multiline?: boolean
  placeholder?: string
  hint?: string
}

export function TextField({ label, value, onChange, type = 'text', rtl, multiline, placeholder, hint }: TextProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {multiline ? (
        <textarea id={id} className="input min-h-[84px]" dir={rtl ? 'rtl' : undefined} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} className="input" type={type} dir={rtl ? 'rtl' : type === 'tel' || type === 'email' || type === 'url' ? 'ltr' : undefined} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
    </div>
  )
}

export function NumberField({ label, value, onChange, hint, step }: { label: string; value: number | undefined; onChange: (v: number) => void; hint?: string; step?: number }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} className="input" type="number" inputMode="decimal" step={step ?? 'any'} value={Number.isFinite(value) ? value : ''} onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))} />
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
    </div>
  )
}

export function SelectField<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId()
  return (
    <div className="flex items-start gap-3">
      <input id={id} type="checkbox" className="mt-1 h-5 w-5 rounded border-ink-300 accent-[#a68239]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <div>
        <label htmlFor={id} className="text-sm font-semibold text-[#14233b]">{label}</label>
        {hint && <p className="text-xs text-ink-400">{hint}</p>}
      </div>
    </div>
  )
}

// Picture picker: preview, upload a file, or paste a web address.
export function ImageField({ label, value, onChange, folder, hint, aspect = 'aspect-[16/9]', allowClear = true }: { label: string; value: string | undefined; onChange: (url: string) => void; folder: string; hint?: string; aspect?: string; allowClear?: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showUrl, setShowUrl] = useState(false)
  const urlId = useId()

  async function onFile(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith('image/')) { setError('Choose a picture file (JPG, PNG or WebP).'); return }
    if (file.size > 10 * 1024 * 1024) { setError('That picture is over 10 MB. Please use a smaller file.'); return }
    setBusy(true); setError(null)
    try { onChange(await uploadImage(file, folder)) } catch (err) {
      setError(err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : 'Upload failed')
    } finally { setBusy(false); if (input.current) input.current.value = '' }
  }

  return (
    <div>
      <div className="label">{label}</div>
      <div className={`relative overflow-hidden rounded-xl border border-dashed border-ink-200 bg-ink-50 ${aspect}`}
        onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void onFile(e.dataTransfer.files?.[0]) }}>
        {value ? <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover" /> : (
          <div className="absolute inset-0 grid place-items-center text-xs text-ink-400">No picture</div>
        )}
        {busy && <div className="absolute inset-0 grid place-items-center bg-white/70"><Loader2 className="h-6 w-6 animate-spin text-ink-500" /></div>}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={() => input.current?.click()} className="btn-outline px-3 py-1.5 text-xs"><ImagePlus className="h-3.5 w-3.5" /> Upload</button>
        <button type="button" onClick={() => setShowUrl((v) => !v)} className="btn-ghost px-3 py-1.5 text-xs"><Link2 className="h-3.5 w-3.5" /> Web address</button>
        {allowClear && value && <button type="button" onClick={() => onChange('')} className="btn-ghost px-3 py-1.5 text-xs text-rose-600"><Trash2 className="h-3.5 w-3.5" /> Remove</button>}
      </div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => void onFile(e.target.files?.[0])} />
      {showUrl && (
        <div className="mt-2">
          <label htmlFor={urlId} className="sr-only">Picture web address</label>
          <input id={urlId} className="input text-xs" dir="ltr" placeholder="https://…" value={value?.startsWith('data:') ? '' : value ?? ''} onChange={(e) => onChange(e.target.value.trim())} />
        </div>
      )}
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
      {error && <p role="alert" className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  )
}

export function confirmDelete(what: string) {
  return window.confirm(`Delete ${what}? This cannot be undone.`)
}
