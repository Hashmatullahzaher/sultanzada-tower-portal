import { useState } from 'react'
import { PLAN_PLACEHOLDER } from '@/lib/plans'
import { motion } from 'framer-motion'
import { Compass, Maximize2, Minimize2, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import type { Unit } from '@/data/types'

interface FloorPlanModalProps {
  open: boolean
  onClose: () => void
  unit: Unit
}

export function FloorPlanModal({ open, onClose, unit }: FloorPlanModalProps) {
  const { t } = useI18n()
  const [zoom, setZoom] = useState(1)
  const [fullscreen, setFullscreen] = useState(false)

  if (!open) return null

  const planImg = unit.planImage || PLAN_PLACEHOLDER
  const planLabel = unit.planLabel || unit.code
  const beds = unit.bedrooms ?? 3
  const baths = unit.bathrooms ?? 2
  const living = unit.livingRooms ?? 1

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#081226]/85 backdrop-blur-md transition-opacity" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-float transition-all ${
          fullscreen ? 'h-[96vh] w-[98vw]' : 'max-h-[90vh] w-full max-w-5xl'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-50 text-gold-600 ring-1 ring-gold-200">
              <Compass className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-lg font-bold text-ink-900">{t('p.unitPlan')}</h3>
                <span className="chip bg-brand-50 font-mono text-brand-700">{planLabel}</span>
              </div>
              <p className="text-xs text-ink-400">
                {unit.code} · Floor {unit.floor} · {unit.areaM2} m²
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-xl border border-ink-100 bg-ink-50/60 p-1">
              <button
                onClick={() => setZoom((z) => Math.max(0.75, z - 0.25))}
                className="rounded-lg p-1.5 text-ink-600 hover:bg-white hover:text-ink-900"
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="px-2 text-xs font-mono font-semibold text-ink-500">{Math.round(zoom * 100)}%</span>
              <button
                onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))}
                className="rounded-lg p-1.5 text-ink-600 hover:bg-white hover:text-ink-900"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={() => setFullscreen((f) => !f)}
              className="rounded-xl border border-ink-100 p-2.5 text-ink-600 hover:bg-ink-50 hover:text-ink-900"
              title={fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>

            <button
              onClick={onClose}
              className="rounded-xl border border-ink-100 p-2.5 text-ink-600 hover:bg-ink-50 hover:text-ink-900"
              title="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Plan display area */}
        <div className="relative flex-1 overflow-auto bg-[#fafbfe] p-6 text-center">
          <div className="inline-block transition-transform duration-200" style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}>
            <img
              src={planImg}
              alt={`Plan ${planLabel}`}
              className="max-h-[60vh] w-auto max-w-full rounded-xl object-contain shadow-card ring-1 ring-ink-100"
            />
          </div>

          {/* North indicator */}
          <div className="absolute end-8 top-8 flex flex-col items-center gap-1 rounded-2xl border border-ink-100 bg-white/90 px-3 py-2 shadow-soft backdrop-blur">
            <div className="font-display text-[10px] font-extrabold text-gold-600">N</div>
            <div className="h-6 w-0.5 bg-gradient-to-t from-ink-300 to-gold-500" />
            <div className="text-[9px] font-bold text-ink-400">NORTH</div>
          </div>
        </div>

        {/* Footer specs bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 bg-white px-6 py-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-lg bg-ink-50 px-2.5 py-1 font-semibold text-ink-700">
              {t('p.area')}: <strong>{unit.areaM2} m²</strong>
            </span>
            <span className="rounded-lg bg-ink-50 px-2.5 py-1 font-semibold text-ink-700">
              {t('p.bedrooms')}: <strong>{beds}</strong>
            </span>
            <span className="rounded-lg bg-ink-50 px-2.5 py-1 font-semibold text-ink-700">
              {t('p.bathrooms')}: <strong>{baths}</strong>
            </span>
            <span className="rounded-lg bg-ink-50 px-2.5 py-1 font-semibold text-ink-700">
              {t('p.livingRoom')}: <strong>{living}</strong>
            </span>
            {unit.view && (
              <span className="rounded-lg bg-brand-50 px-2.5 py-1 font-semibold text-brand-700">
                {unit.view}
              </span>
            )}
          </div>
          <div className="text-[11px] text-ink-400">
            {t('demo.badge')} · Architectural 3D render preview
          </div>
        </div>
      </motion.div>
    </div>
  )
}
