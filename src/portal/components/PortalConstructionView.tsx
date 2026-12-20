import { motion } from 'framer-motion'
import { Calendar, CheckCircle2, HardHat, Play, Sparkles } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import { useBrand } from '@/content/branding'
import { formatDate } from '@/lib/format'
import type { ConstructionUpdate } from '@/data/types'

interface PortalConstructionViewProps {
  updates: ConstructionUpdate[]
  overallProgress: number
  lang: 'en' | 'fa'
  onPlayVideo: (u: ConstructionUpdate) => void
}

export function PortalConstructionView({
  updates,
  overallProgress,
  lang,
  onPlayVideo,
}: PortalConstructionViewProps) {
  const { t } = useI18n()
  const brand = useBrand()
  const latest = updates[0]

  const milestones = [
    { name: 'Foundation & Basements', pct: 100, done: true },
    { name: 'Tower Concrete Structure', pct: 100, done: true },
    { name: 'Curved Glass Facade', pct: 75, active: true },
    { name: 'Podium Interior Fit-out', pct: 40, active: true },
    { name: 'Final Inspection & Testing', pct: 0, planned: true },
    { name: 'Handover to Buyers', pct: 0, planned: true },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Top Banner with Overall Progress */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0b1a3f] to-[#122452] p-6 text-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="chip bg-gold-400/20 text-gold-300 ring-1 ring-gold-400/40 text-xs">
              <HardHat className="h-3.5 w-3.5" /> Project Milestone Documentation
            </span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-white">
              {t('p.construction')}
            </h2>
            <p className="mt-1 text-xs text-white/70">
              Site updates from {brand.brandName} · {brand.city}
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl bg-white/10 p-4 backdrop-blur">
            <div className="text-end">
              <div className="text-[10px] uppercase font-bold text-gold-300">{t('p.overallProgress')}</div>
              <div className="font-display text-3xl font-extrabold text-white">{overallProgress}%</div>
            </div>
          </div>
        </div>

        {/* Big Progress Bar */}
        <div className="mt-6">
          <div className="h-3 w-full overflow-hidden rounded-full bg-white/20">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-gold-400 via-gold-300 to-gold-500"
              initial={{ width: 0 }}
              animate={{ width: `${overallProgress}%` }}
              transition={{ duration: 1 }}
            />
          </div>
        </div>
      </div>

      {/* Featured Video Highlight Card */}
      {latest && (
        <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between border-b border-ink-100 pb-4 mb-4">
            <div>
              <div className="text-[10px] font-bold uppercase text-gold-600 tracking-wider">
                {t('p.latestUpdate')}
              </div>
              <h3 className="font-display text-lg font-bold text-ink-900">{latest.title}</h3>
            </div>
            <span className="chip bg-emerald-50 text-emerald-700 font-bold text-xs ring-1 ring-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" /> Published
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-center">
            <button
              onClick={() => onPlayVideo(latest)}
              className="group relative block aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-card"
            >
              <img
                src={latest.thumbnailUrl}
                alt={latest.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 text-brand-700 shadow-float backdrop-blur transition group-hover:scale-110">
                  <Play className="h-7 w-7 translate-x-0.5" fill="currentColor" />
                </span>
              </span>
              <span className="absolute bottom-3 start-4 end-4 text-start text-white">
                <span className="chip bg-gold-400/90 text-gold-950 text-[10px] font-bold mb-1">
                  <Sparkles className="h-3 w-3" /> Monthly Video Stream
                </span>
                <span className="block font-display text-sm font-bold truncate">{latest.title}</span>
              </span>
            </button>

            <div className="space-y-3 text-xs text-ink-600">
              <div className="flex items-center gap-2 text-ink-400">
                <Calendar className="h-4 w-4 text-gold-600" />
                <span>Published: {formatDate(latest.date, lang)}</span>
                <span>·</span>
                <span className="font-semibold text-brand-700">{latest.milestone} Phase</span>
              </div>
              <p className="text-sm leading-relaxed text-ink-700">{latest.description}</p>
              <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-xs text-brand-900 leading-relaxed">
                <span className="font-bold block mb-1">Resident Engineer Notes:</span>
                Vertical structure reached upper residential levels. Curtain wall facade glazing and commercial podium
                interior installations are advancing on schedule.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Milestones Overview Strip */}
      <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card">
        <h3 className="font-display text-base font-bold text-ink-900 border-b border-ink-100 pb-3 mb-4">
          Key Construction Phases
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 text-xs">
          {milestones.map((m) => (
            <div key={m.name} className="rounded-2xl border border-ink-100 bg-ink-50/40 p-3 text-center">
              <div className="text-[10px] font-bold text-ink-400 uppercase">{m.name}</div>
              <div className="mt-1 font-display text-lg font-bold text-ink-900">{m.pct}%</div>
              <span className={`mt-1 chip text-[9px] font-bold ${m.done ? 'bg-emerald-50 text-emerald-700' : m.active ? 'bg-gold-50 text-gold-700' : 'bg-ink-100 text-ink-500'}`}>
                {m.done ? 'Complete' : m.active ? 'In Progress' : 'Planned'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Construction Update Gallery */}
      <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card">
        <h3 className="font-display text-base font-bold text-ink-900 border-b border-ink-100 pb-3 mb-4">
          Monthly Construction Archive (2026)
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {updates.map((u) => (
            <button
              key={u.id}
              onClick={() => onPlayVideo(u)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-ink-100 bg-[#f9fafc] text-start transition hover:border-gold-400 hover:shadow-soft"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-black">
                <img
                  src={u.thumbnailUrl}
                  alt={u.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition" />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-brand-700 shadow-soft">
                    <Play className="h-4 w-4 translate-x-0.5" fill="currentColor" />
                  </span>
                </span>
                <span className="absolute bottom-2 start-2 end-2 flex justify-between text-[10px] font-bold text-white">
                  <span>{new Date(u.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                  <span className="chip bg-gold-400 text-ink-950 text-[9px] py-0">{u.projectProgress}%</span>
                </span>
              </div>

              <div className="p-3.5">
                <div className="text-[10px] font-bold uppercase text-gold-700">{u.milestone}</div>
                <h4 className="mt-0.5 font-display text-xs font-bold text-ink-900 line-clamp-1">{u.title}</h4>
                <p className="mt-1 text-[11px] text-ink-500 line-clamp-2 leading-tight">{u.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
