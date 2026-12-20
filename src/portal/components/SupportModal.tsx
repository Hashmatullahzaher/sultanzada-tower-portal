import { useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Headphones, Send, X } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import { useBrand } from '@/content/branding'

interface SupportModalProps {
  open: boolean
  onClose: () => void
  customerName: string
  agentName: string
}

export function SupportModal({ open, onClose, customerName, agentName }: SupportModalProps) {
  const { t } = useI18n()
  const brand = useBrand()
  const [subject, setSubject] = useState('Payment installment inquiry')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)

  if (!open) return null

  // There is no message server: the message opens in WhatsApp (or the email
  // app) already written, and the customer presses send there.
  const wa = (brand.whatsapp || brand.phone).replace(/[^\d]/g, '')
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const text = `${subject}\n\n${message}\n\n— ${customerName}`
    const url = wa
      ? `https://wa.me/${wa}?text=${encodeURIComponent(text)}`
      : brand.email ? `mailto:${brand.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}` : ''
    if (url) window.open(url, '_blank', 'noopener,noreferrer')
    setSent(true)
  }

  const handleClose = () => {
    setSent(false)
    setMessage('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#081226]/80 backdrop-blur-sm" onClick={handleClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-float"
      >
        <div className="bg-gradient-to-br from-[#0b1a3f] to-[#122452] p-6 text-white">
          <button
            onClick={handleClose}
            className="absolute end-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-400 text-ink-950 font-bold">
              <Headphones className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold">{t('p.contactSupport')}</h3>
              {agentName && <p className="text-xs text-white/70">Your sales advisor: <strong>{agentName}</strong></p>}
            </div>
          </div>
        </div>

        <div className="p-6">
          {sent ? (
            <div className="py-6 text-center">
              <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 ring-4 ring-emerald-100">
                <CheckCircle2 className="h-8 w-8" />
              </span>
              <h4 className="font-display text-lg font-bold text-ink-900">{wa ? 'Your message is ready in WhatsApp' : brand.email ? 'Your message is ready in your email app' : 'Please call the office'}</h4>
              <p className="mt-2 text-xs text-ink-500 leading-relaxed max-w-sm mx-auto">
                {wa || brand.email
                  ? <>Press send there to reach the {brand.brandName} sales office{agentName ? <> and <strong>{agentName}</strong></> : null}. If nothing opened, call <span dir="ltr">{brand.phone}</span>.</>
                  : <>Call <span dir="ltr">{brand.phone}</span> and mention: “{subject}”.</>}
              </p>
              <button onClick={handleClose} className="btn bg-brand-600 text-white mt-6">
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Inquiry Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="input text-xs font-semibold"
                >
                  <option value="Payment installment inquiry">Payment / Installment Inquiry</option>
                  <option value="Unit modification request">Unit Fit-Out / Floor Plan Details</option>
                  <option value="Document request">Official Document Request</option>
                  <option value="Site visit scheduling">Schedule a site visit</option>
                  <option value="General inquiry">Other Inquiry</option>
                </select>
              </div>

              <div>
                <label className="label">Message</label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your question or request here..."
                  className="input text-xs"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button type="button" onClick={handleClose} className="btn-ghost">
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn bg-gradient-to-r from-gold-500 to-gold-600 font-bold text-white shadow-soft"
                >
                  <Send className="h-4 w-4" /> {wa ? 'Continue in WhatsApp' : 'Continue'}
                </button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  )
}
