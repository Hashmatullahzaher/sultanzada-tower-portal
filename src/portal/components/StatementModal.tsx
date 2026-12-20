import { motion } from 'framer-motion'
import { FileSpreadsheet, Printer, X } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import { useBrand } from '@/content/branding'
import { formatDate } from '@/lib/format'
import type { Customer, Payment, Unit } from '@/data/types'
import type { ContractSummary } from '@/lib/selectors'

interface StatementModalProps {
  open: boolean
  onClose: () => void
  customer: Customer
  unit: Unit
  sum: ContractSummary
  payments: Payment[]
  money: (n: number) => string
}

export function StatementModal({ open, onClose, customer, unit, sum, payments, money }: StatementModalProps) {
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
        <div className="flex items-center justify-between border-b border-ink-100 bg-[#0b1a3f] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-400 text-ink-950 font-bold">
              <FileSpreadsheet className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold">{t('p.doc.statement')}</h3>
              <p className="text-xs text-white/70">Certified Account Statement · Customer ID: {customer.code}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="flex justify-between items-start border-b border-ink-100 pb-4">
            <div>
              <div className="font-display text-xl font-bold text-ink-900">{brand.brandName}</div>
              <div className="text-xs text-ink-400">Statement Date: {formatDate(new Date().toISOString(), lang)}</div>
            </div>
            <div className="text-end">
              <div className="text-xs font-semibold text-ink-500">Account Owner</div>
              <div className="font-bold text-ink-900">{customer.name}</div>
              <div className="text-xs text-ink-500">Unit {unit.code} · Floor {unit.floor}</div>
            </div>
          </div>

          {/* Account KPIs */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-ink-100 bg-ink-50/50 p-4">
              <div className="text-[10px] uppercase font-bold text-ink-400">{t('p.totalPrice')}</div>
              <div className="font-display text-lg font-extrabold text-ink-900">{money(sum.total)}</div>
            </div>
            <div className="rounded-2xl border border-ink-100 bg-emerald-50/50 p-4">
              <div className="text-[10px] uppercase font-bold text-emerald-600">{t('p.paidAmount')}</div>
              <div className="font-display text-lg font-extrabold text-emerald-700">{money(sum.paid)}</div>
            </div>
            <div className="rounded-2xl border border-ink-100 bg-amber-50/50 p-4">
              <div className="text-[10px] uppercase font-bold text-amber-600">{t('p.remaining')}</div>
              <div className="font-display text-lg font-extrabold text-amber-700">{money(sum.remaining)}</div>
            </div>
          </div>

          {/* Transaction Ledger */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-400 mb-2">Itemized Payments & Ledger</h4>
            <div className="overflow-x-auto rounded-xl border border-ink-100">
              <table className="w-full text-xs">
                <thead className="bg-ink-50 text-ink-400 uppercase">
                  <tr>
                    <th className="px-3 py-2 text-start">Date</th>
                    <th className="px-3 py-2 text-start">Description</th>
                    <th className="px-3 py-2 text-start">Receipt #</th>
                    <th className="px-3 py-2 text-end">Amount</th>
                    <th className="px-3 py-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-50">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-3 py-2 text-ink-600">{formatDate(p.date, lang)}</td>
                      <td className="px-3 py-2 font-semibold text-ink-900">
                        {p.installmentNo === 0 ? 'Down Payment / Booking' : `Installment #${p.installmentNo}`}
                      </td>
                      <td className="px-3 py-2 font-mono text-ink-500">{p.receiptId}</td>
                      <td className="px-3 py-2 text-end font-bold text-emerald-600">{money(p.amount)}</td>
                      <td className="px-3 py-2 text-center">
                        <span className="chip bg-emerald-50 text-emerald-700 text-[9px] font-bold">Paid</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-ink-100 bg-ink-50/50 px-6 py-4">
          <span className="text-xs text-ink-400">{t('demo.badge')} · Verified Live Account Ledger</span>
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
