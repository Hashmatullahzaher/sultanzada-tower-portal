import { motion } from 'framer-motion'
import { FileText, Printer, ShieldCheck, X } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import { useBrand } from '@/content/branding'
import { formatDate } from '@/lib/format'
import type { Contract, Customer, Project, Unit } from '@/data/types'

interface ContractModalProps {
  open: boolean
  onClose: () => void
  contract: Contract
  customer: Customer
  unit: Unit
  project: Project
  money: (n: number) => string
}

export function ContractModal({ open, onClose, contract, customer, unit, project, money }: ContractModalProps) {
  const { t, lang } = useI18n()
  const brand = useBrand()

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#081226]/85 backdrop-blur-md" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-float"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-ink-100 bg-[#0b1a3f] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-400 text-ink-950 font-bold">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold">{t('p.doc.contract')}</h3>
              <p className="text-xs text-white/70">
                Official Property Purchase & Installment Agreement · Ref: {contract.id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Contract Document Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 text-sm text-ink-800">
          {/* Header crest */}
          <div className="flex flex-wrap items-center justify-between border-b border-ink-100 pb-6">
            <div>
              <div className="flex items-center gap-3">
                <img src={brand.images.logo} alt="" className="h-12 w-12 object-contain" />
                <div>
                  <div className="font-display text-2xl font-black text-ink-900 tracking-tight">{brand.brandName}</div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-gold-600">{brand.developerName}</div>
                  <div className="text-xs text-ink-400">{brand.address}</div>
                </div>
              </div>
            </div>
            <div className="text-end">
              <span className="chip bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" /> Contract summary
              </span>
              <div className="mt-1 text-xs text-ink-500">Date: {formatDate(contract.signedDate, lang)}</div>
            </div>
          </div>

          {/* Parties & Property */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-ink-100 bg-ink-50/40 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink-400">Buyer (Purchaser)</h4>
              <div className="mt-1 font-display text-base font-bold text-ink-900">{customer.name}</div>
              <div className="text-xs text-ink-500">Customer ID: {customer.code || customer.id}</div>
              <div className="text-xs text-ink-500">{customer.email}</div>
              <div className="text-xs text-ink-500">{customer.phone}</div>
            </div>

            <div className="rounded-2xl border border-ink-100 bg-ink-50/40 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink-400">Allocated Property</h4>
              <div className="mt-1 font-display text-base font-bold text-ink-900">
                Unit {unit.code} ({unit.typeLabel})
              </div>
              <div className="text-xs text-ink-500">Building: {project.name}</div>
              <div className="text-xs text-ink-500">Floor: {unit.floor} · Area: {unit.areaM2} m²</div>
              <div className="text-xs text-ink-500">Plan Design: {unit.planLabel || 'Typical Apartment'}</div>
            </div>
          </div>

          {/* Financial summary */}
          <div className="rounded-2xl border border-ink-100 p-4 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-400">Financial Terms</h4>
            <div className="flex justify-between text-sm py-1 border-b border-ink-50">
              <span className="text-ink-600">Total Purchase Price:</span>
              <span className="font-bold text-ink-900">{money(contract.totalPrice)}</span>
            </div>
            <div className="flex justify-between text-sm py-1 border-b border-ink-50">
              <span className="text-ink-600">Initial Down Payment:</span>
              <span className="font-bold text-emerald-600">{money(contract.downPayment)} (Paid)</span>
            </div>
            <div className="flex justify-between text-sm py-1 border-b border-ink-50">
              <span className="text-ink-600">Installment Term:</span>
              <span className="font-semibold text-ink-800">{contract.termMonths} Months ({contract.cadence})</span>
            </div>
            <div className="flex justify-between text-sm py-1">
              <span className="text-ink-600">Total Installments:</span>
              <span className="font-semibold text-ink-800">{contract.installments.length} Scheduled Payments</span>
            </div>
          </div>

          {/* Statutory clause note */}
          <div className="rounded-2xl bg-brand-50/50 p-4 text-xs text-brand-900 leading-relaxed">
            <span className="font-bold block mb-1">Standard Ownership Terms:</span>
            Upon completion of scheduled installment payments in accordance with this agreement, the title deed and
            occupancy rights to Unit {unit.code} shall be formally transferred to the Buyer.
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-ink-100 bg-ink-50/50 px-6 py-4">
          <span className="text-xs text-ink-400">{t('demo.badge')} · Digital Contract View</span>
          <div className="flex items-center gap-2">
            <button onClick={() => window.print()} className="btn-outline text-xs">
              <Printer className="h-4 w-4" /> Print
            </button>
            <button onClick={onClose} className="btn bg-brand-600 text-white hover:bg-brand-700 text-xs">
              Close
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
