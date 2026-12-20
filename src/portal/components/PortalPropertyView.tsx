import { motion } from 'framer-motion'
import { Eye, FileText, Home, Maximize2, ShieldCheck } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import { useBrand } from '@/content/branding'
import type { Block, Project, Unit } from '@/data/types'

interface PortalPropertyViewProps {
  unit: Unit
  block?: Block
  project: Project
  onOpenPlan: () => void
  onOpenContract: () => void
}

export function PortalPropertyView({
  unit,
  block,
  project,
  onOpenPlan,
  onOpenContract,
}: PortalPropertyViewProps) {
  const { t } = useI18n()
  const brand = useBrand()
  const planImg = unit.planImage || brand.images.day
  const planLabel = unit.planLabel || unit.code
  const amenities = brand.features.map((f) => ({ name: f.en, desc: f.fa }))

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#0b1a3f] to-[#162f6b] p-6 text-white shadow-card">
        <div>
          <span className="chip bg-gold-400/20 text-gold-300 ring-1 ring-gold-400/40 text-xs">
            <Home className="h-3.5 w-3.5" /> Allocated Ownership Unit
          </span>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-white">
            Unit {unit.code} — {unit.typeLabel}
          </h2>
          <p className="mt-1 text-xs text-white/70">
            {block?.name ?? 'Main Building'}, {project.name} · {brand.city}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={onOpenPlan} className="btn bg-gold-500 font-bold text-ink-950 hover:bg-gold-400 shadow-soft">
            <Eye className="h-4 w-4" /> {t('p.viewIn3d')}
          </button>
          <button onClick={onOpenContract} className="btn bg-white/10 text-white hover:bg-white/20 backdrop-blur">
            <FileText className="h-4 w-4" /> {t('p.qa.contract')}
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: 3D Furnished Plan Lightbox Trigger */}
        <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-ink-100 pb-4">
            <div>
              <h3 className="font-display text-base font-bold text-ink-900">{t('p.unitPlan')}</h3>
              <p className="text-xs text-ink-400">Architectural 3D furnished layout plan</p>
            </div>
            <button onClick={onOpenPlan} className="btn-outline text-xs">
              <Maximize2 className="h-3.5 w-3.5" /> {t('p.fullscreen')}
            </button>
          </div>

          <div
            onClick={onOpenPlan}
            className="group relative my-4 cursor-pointer overflow-hidden rounded-2xl bg-[#fafbfe] p-4 text-center ring-1 ring-ink-100/70 transition hover:bg-[#f2f5fb]"
          >
            <img
              src={planImg}
              alt={`Plan ${planLabel}`}
              className="mx-auto max-h-80 w-auto object-contain transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 grid place-items-center bg-[#081226]/20 opacity-0 transition group-hover:opacity-100">
              <span className="chip bg-white font-bold text-ink-900 shadow-float">
                <Maximize2 className="h-4 w-4 text-gold-500" /> Click to Inspect Fullscreen
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 border-t border-ink-100 pt-4 text-xs">
            <div className="rounded-xl bg-ink-50/50 p-3">
              <div className="text-[10px] font-semibold uppercase text-ink-400">{t('p.area')}</div>
              <div className="font-display text-base font-bold text-ink-900">{unit.areaM2} m²</div>
            </div>
            <div className="rounded-xl bg-ink-50/50 p-3">
              <div className="text-[10px] font-semibold uppercase text-ink-400">{t('p.bedrooms')}</div>
              <div className="font-display text-base font-bold text-ink-900">{unit.bedrooms ?? 3} Rooms</div>
            </div>
            <div className="rounded-xl bg-ink-50/50 p-3">
              <div className="text-[10px] font-semibold uppercase text-ink-400">{t('p.livingRoom')}</div>
              <div className="font-display text-base font-bold text-ink-900">{unit.livingRooms ?? 1} Hall</div>
            </div>
            <div className="rounded-xl bg-ink-50/50 p-3">
              <div className="text-[10px] font-semibold uppercase text-ink-400">{t('p.bathrooms')}</div>
              <div className="font-display text-base font-bold text-ink-900">{unit.bathrooms ?? 2} Baths</div>
            </div>
          </div>
        </div>

        {/* Right: Property Details & Building Specs */}
        <div className="space-y-6">
          <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card space-y-4">
            <h3 className="font-display text-base font-bold text-ink-900 border-b border-ink-100 pb-3">
              Unit Specifications
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1 border-b border-ink-50">
                <span className="text-ink-500">Project</span>
                <span className="font-bold text-ink-900">{project.name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ink-50">
                <span className="text-ink-500">Building / Block</span>
                <span className="font-bold text-ink-900">{block?.name ?? 'Tower 1'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ink-50">
                <span className="text-ink-500">Floor Level</span>
                <span className="font-bold text-ink-900">Floor {unit.floor} of 18</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ink-50">
                <span className="text-ink-500">Unit Number</span>
                <span className="font-bold text-ink-900 font-mono">{unit.code}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ink-50">
                <span className="text-ink-500">Plan Design</span>
                <span className="font-bold text-brand-700 font-mono">Plan {planLabel}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ink-50">
                <span className="text-ink-500">View / Orientation</span>
                <span className="font-bold text-ink-900">{unit.view || 'City & Boulevard View'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-ink-500">Status</span>
                <span className="chip bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                  <ShieldCheck className="h-3 w-3" /> Under Contract
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card">
            <h3 className="font-display text-base font-bold text-ink-900 border-b border-ink-100 pb-3 mb-3">
              Building Highlights
            </h3>
            <div className="space-y-2 text-xs">
              {amenities.map((a, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-gold-500 shrink-0" />
                  <div>
                    <div className="font-bold text-ink-800">{a.name}</div>
                    <div className="font-fa text-[11px] text-ink-400" dir="rtl">{a.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
