import { useBrand } from '@/content/branding'

export function Logo({
  className = '', mark = false, tone = 'light',
}: {
  className?: string
  mark?: boolean
  tone?: 'light' | 'dark'
}) {
  const dark = tone === 'dark'
  const brand = useBrand()
  if (!dark) {
    return (
      <div className={`flex items-center gap-2.5 ${className}`}>
        <div className="grid h-9 w-9 place-items-center overflow-hidden rounded-xl bg-white p-0.5 shadow-soft ring-1 ring-ink-100">
          <img src={brand.images.logo} alt="" className="h-full w-full object-contain" />
        </div>
        {!mark && (
          <div className="leading-tight">
            <div className="font-display text-[15px] font-extrabold tracking-tight text-ink-900">{brand.brandName}</div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">Property Platform</div>
          </div>
        )}
      </div>
    )
  }
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-white p-0.5">
        <img src={brand.images.logo} alt="" className="h-full w-full object-contain" />
      </div>
      {!mark && (
        <div className="min-w-0 leading-tight">
          <div className="font-display text-[15px] font-extrabold tracking-[.02em] text-white">{brand.brandName}</div>
          <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[.12em] text-slate-400">Property Management</div>
        </div>
      )}
    </div>
  )
}
