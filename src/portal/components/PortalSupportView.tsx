import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, ExternalLink, Headphones, HelpCircle, Mail, MapPin, MessageSquare, Phone } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import { mapEmbedUrl, mapLinkUrl, useBrand } from '@/content/branding'
import type { Customer } from '@/data/types'

interface PortalSupportViewProps {
  customer: Customer
  onOpenMessageModal: () => void
}

export function PortalSupportView({ customer, onOpenMessageModal }: PortalSupportViewProps) {
  const { t } = useI18n()
  const brand = useBrand()
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const faqs = [
    {
      q: 'How can I pay my upcoming installment?',
      a: `Pay by bank transfer or in person at the ${brand.brandName} sales office (${brand.address}). Once the office records your payment, the receipt and your new balance appear in this portal.`,
    },
    {
      q: 'Where are my payment receipts?',
      a: 'Every payment the office records gets a receipt. Open Payments or Documents in this portal to view or print it.',
    },
    {
      q: 'Something in my balance looks wrong.',
      a: `Contact your advisor${customer.agent ? ` (${customer.agent})` : ''} or call the sales office. Bring your receipt number so they can check it quickly.`,
    },
    {
      q: 'Can I change details in my apartment?',
      a: 'Layout and finishing requests are discussed with your advisor before the interior works start on your floor.',
    },
  ]

  const phones = [brand.phone, brand.phone2].filter(Boolean)
  const wa = (brand.whatsapp || brand.phone).replace(/[^\d]/g, '')

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-[#0b1a3f] to-[#162f6b] p-6 text-white shadow-card">
        <span className="chip bg-gold-400/20 text-gold-300 ring-1 ring-gold-400/40 text-xs">
          <Headphones className="h-3.5 w-3.5" /> Customer care
        </span>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-white">{t('p.needHelp')}</h2>
        <p className="mt-1 text-xs text-white/70">
          Help for {brand.brandName} owners{customer.agent ? <> · Your advisor: <strong>{customer.agent}</strong></> : null}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {phones.length > 0 && (
          <a href={`tel:${phones[0].replace(/\s/g, '')}`} className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-ink-100 bg-white p-6 text-center shadow-card transition hover:border-gold-300 hover:shadow-soft">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Phone className="h-6 w-6" /></span>
            <div className="font-display text-sm font-bold text-ink-900">{t('p.call')}</div>
            {phones.map((p) => <div key={p} className="font-mono text-xs font-semibold text-brand-700" dir="ltr">{p}</div>)}
            {brand.officeHours && <div className="text-[10px] text-ink-400">{brand.officeHours}</div>}
          </a>
        )}

        {wa && (
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-ink-100 bg-white p-6 text-center shadow-card transition hover:border-gold-300 hover:shadow-soft">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><MessageSquare className="h-6 w-6" /></span>
            <div className="font-display text-sm font-bold text-ink-900">{t('p.whatsapp')}</div>
            <div className="font-mono text-xs font-semibold text-emerald-700" dir="ltr">{brand.whatsapp || brand.phone}</div>
            <div className="text-[10px] text-ink-400">Opens WhatsApp</div>
          </a>
        )}

        {brand.email ? (
          <a href={`mailto:${brand.email}`} className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-ink-100 bg-white p-6 text-center shadow-card transition hover:border-gold-300 hover:shadow-soft">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-50 text-gold-600"><Mail className="h-6 w-6" /></span>
            <div className="font-display text-sm font-bold text-ink-900">{t('p.email')}</div>
            <div className="font-mono text-xs font-semibold text-gold-700">{brand.email}</div>
          </a>
        ) : (
          <button onClick={onOpenMessageModal} className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-ink-100 bg-white p-6 text-center shadow-card transition hover:border-gold-300 hover:shadow-soft">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-50 text-gold-600"><Mail className="h-6 w-6" /></span>
            <div className="font-display text-sm font-bold text-ink-900">Write a message</div>
            <div className="text-xs font-semibold text-gold-700">Prepare it, then send by WhatsApp</div>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2 border-b border-ink-100 pb-3">
            <MapPin className="h-5 w-5 text-gold-600" />
            <h3 className="font-display text-base font-bold text-ink-900">{t('p.salesOffice')}</h3>
          </div>
          <div className="space-y-2 text-xs text-ink-700">
            <p className="font-bold text-ink-900">{brand.brandName}</p>
            <p className="text-ink-500 leading-relaxed">{brand.address}</p>
            <p className="font-fa text-ink-500" dir="rtl">{brand.addressFa}</p>
            {brand.officeHours && <div className="rounded-xl bg-ink-50 p-3 text-[11px] text-ink-600"><span className="font-bold block">Office hours</span>{brand.officeHours}</div>}
          </div>
          {brand.mapQuery.trim() && (
            <>
              <div className="overflow-hidden rounded-2xl border border-ink-100">
                <iframe title={`Map: ${brand.address}`} src={mapEmbedUrl(brand.mapQuery)} className="h-[220px] w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
              <a href={mapLinkUrl(brand.mapQuery)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline">
                Get directions <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </>
          )}
        </div>

        <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card lg:col-span-2 space-y-3">
          <div className="flex items-center gap-2 border-b border-ink-100 pb-3">
            <HelpCircle className="h-5 w-5 text-gold-600" />
            <h3 className="font-display text-base font-bold text-ink-900">{t('p.faq')}</h3>
          </div>
          <div className="space-y-2">
            {faqs.map((faq, i) => {
              const isOpen = openFaq === i
              return (
                <div key={i} className="rounded-2xl border border-ink-100/80 overflow-hidden">
                  <button onClick={() => setOpenFaq(isOpen ? null : i)} aria-expanded={isOpen} className="flex w-full items-center justify-between p-4 text-start text-xs font-bold text-ink-900 hover:bg-ink-50 transition">
                    <span>{faq.q}</span>
                    <ChevronDown className={`h-4 w-4 text-ink-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && <div className="border-t border-ink-50 bg-[#fafbfe] p-4 text-xs text-ink-600 leading-relaxed">{faq.a}</div>}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
