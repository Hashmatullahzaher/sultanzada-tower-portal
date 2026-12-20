import { useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, CheckCircle2, Pause, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import { formatDate } from '@/lib/format'
import type { ConstructionUpdate } from '@/data/types'

interface ConstructionVideoModalProps {
  open: boolean
  onClose: () => void
  update: ConstructionUpdate | null
  lang: 'en' | 'fa'
}

export function ConstructionVideoModal({ open, onClose, update, lang }: ConstructionVideoModalProps) {
  const { t } = useI18n()
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(false)

  if (!open || !update) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#081226]/85 backdrop-blur-md" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-float"
      >
        {/* Video simulation viewport */}
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          <img
            src={update.thumbnailUrl}
            alt={update.title}
            className={`h-full w-full object-cover transition-transform duration-700 ${
              isPlaying ? 'scale-105 filter saturate-105' : 'scale-100'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40" />

          {/* Top badges */}
          <div className="absolute inset-x-4 top-4 flex items-center justify-between">
            <span className="chip bg-gold-400/90 text-gold-950 font-bold backdrop-blur">
              <Sparkles className="h-3 w-3" /> {t('p.demoVideoTitle')}
            </span>
            <button
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/70"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Center Play/Pause indicator */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="group absolute inset-0 grid place-items-center"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white/90 text-brand-700 shadow-float backdrop-blur transition group-hover:scale-110">
              {isPlaying ? <Pause className="h-7 w-7" /> : <Play className="h-7 w-7 translate-x-0.5" fill="currentColor" />}
            </span>
          </button>

          {/* Video bottom control bar */}
          <div className="absolute inset-x-4 bottom-4">
            <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-white/30">
              <motion.div
                className="h-full bg-gold-400"
                initial={{ width: '15%' }}
                animate={{ width: isPlaying ? '72%' : '40%' }}
                transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-white/90">
              <div className="flex items-center gap-2">
                <button onClick={() => setIsPlaying(!isPlaying)} className="hover:text-gold-300">
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <span>·</span>
                <span className="font-mono">01:48 / 03:20</span>
                <span>·</span>
                <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">1080p HD</span>
              </div>
              <button onClick={() => setIsMuted(!isMuted)} className="hover:text-gold-300">
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Update metadata & engineer note */}
        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-gold-600 font-bold uppercase tracking-wider">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(update.date, lang)} · {update.milestone} Milestone
              </div>
              <h3 className="mt-1 font-display text-xl font-bold text-ink-900">{update.title}</h3>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-end">
                <div className="text-[10px] uppercase font-bold text-ink-400">{t('p.overallProgress')}</div>
                <div className="font-display text-2xl font-extrabold text-gold-600">{update.projectProgress}%</div>
              </div>
              <span className="chip bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" /> Verified
              </span>
            </div>
          </div>

          <p className="mt-4 text-sm text-ink-600 leading-relaxed">{update.description}</p>

          <div className="mt-4 rounded-2xl border border-brand-100 bg-brand-50/70 p-4 text-xs text-brand-900">
            <span className="font-bold block mb-1">Architect & Engineering Note:</span>
            {t('p.demoVideoBody')}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
