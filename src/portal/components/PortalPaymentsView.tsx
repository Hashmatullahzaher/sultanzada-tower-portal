import { motion } from 'framer-motion'
import { CheckCircle2, Clock, CreditCard, Download, Receipt as ReceiptIcon } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import { formatDate } from '@/lib/format'
import type { Contract, Installment, Payment } from '@/data/types'
import type { ContractSummary } from '@/lib/selectors'

interface PortalPaymentsViewProps {
  contract: Contract
  sum: ContractSummary
  payments: Payment[]
  money: (n: number) => string
  lang: 'en' | 'fa'
  onPayNow: () => void
  onOpenReceipt: (p: Payment) => void
  onOpenReceiptById: (id: string) => void
}

export function PortalPaymentsView({
  contract,
  sum,
  payments,
  money,
  lang,
  onPayNow,
  onOpenReceipt,
  onOpenReceiptById,
}: PortalPaymentsViewProps) {
  const { t } = useI18n()
  const pct = Math.min(100, Math.max(0, sum.progressPct))

  const statusTone: Record<Installment['status'], string> = {
    paid: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    due: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    overdue: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
    upcoming: 'bg-ink-50 text-ink-500',
    partial: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Top Financial KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-card">
          <div className="text-[11px] font-semibold text-ink-400 uppercase tracking-wide">
            {t('p.totalPrice')}
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-ink-900">
            {money(sum.total)}
          </div>
          <div className="mt-1 text-xs text-ink-400">Agreed Contract Price</div>
        </div>

        <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-card">
          <div className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wide">
            {t('p.paidAmount')}
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-emerald-700">
            {money(sum.paid)}
          </div>
          <div className="mt-1 text-xs text-emerald-600 font-semibold">
            {pct}% Complete
          </div>
        </div>

        <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-card">
          <div className="text-[11px] font-semibold text-amber-600 uppercase tracking-wide">
            {t('p.remaining')}
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-amber-700">
            {money(sum.remaining)}
          </div>
          <div className="mt-1 text-xs text-amber-600">Balance to be paid</div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#0b1a3f] to-[#122452] p-5 text-white shadow-card">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-gold-300">
              {t('p.nextInstallmentDue')}
            </div>
            <div className="mt-1 font-display text-xl font-extrabold text-white">
              {sum.nextDue ? money(sum.nextDue.amount) : 'Fully Paid ✓'}
            </div>
            {sum.nextDue && (
              <div className="text-xs text-white/70">
                Due: {formatDate(sum.nextDue.dueDate, lang)}
              </div>
            )}
          </div>

          {sum.nextDue && (
            <button
              onClick={onPayNow}
              className="mt-3 btn bg-gradient-to-r from-gold-400 to-gold-600 font-bold text-ink-950 py-2 text-xs shadow-soft"
            >
              <CreditCard className="h-3.5 w-3.5" /> {t('p.payNow')}
            </button>
          )}
        </div>
      </div>

      {/* Detailed Installment Schedule */}
      <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-4">
          <div>
            <h3 className="font-display text-base font-bold text-ink-900">{t('p.qa.schedule')}</h3>
            <p className="text-xs text-ink-400">
              Official installment amortization table for Contract #{contract.id}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="chip bg-brand-50 text-brand-700 text-xs font-semibold">
              {contract.installments.length} Total Installments
            </span>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-ink-50/80 text-ink-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">#</th>
                <th className="px-3 py-3 text-start font-semibold">Due Date</th>
                <th className="px-3 py-3 text-end font-semibold">Scheduled Amount</th>
                <th className="px-3 py-3 text-end font-semibold">Paid Amount</th>
                <th className="px-3 py-3 text-end font-semibold">Remaining</th>
                <th className="px-3 py-3 text-center font-semibold">Status</th>
                <th className="px-4 py-3 text-end font-semibold">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {contract.installments.map((inst) => (
                <tr key={inst.no} className="hover:bg-ink-50/50 transition">
                  <td className="px-4 py-3 font-semibold text-ink-700">#{inst.no}</td>
                  <td className="px-3 py-3 text-ink-700">{formatDate(inst.dueDate, lang)}</td>
                  <td className="px-3 py-3 text-end font-bold text-ink-900">{money(inst.amount)}</td>
                  <td className="px-3 py-3 text-end font-semibold text-emerald-600">
                    {inst.paid > 0 ? money(inst.paid) : '—'}
                  </td>
                  <td className="px-3 py-3 text-end text-ink-500">{money(inst.amount - inst.paid)}</td>
                  <td className="px-3 py-3 text-center">
                    <span className={`chip text-[10px] font-bold capitalize ${statusTone[inst.status]}`}>
                      {inst.status === 'paid' ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {inst.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end">
                    {inst.status === 'paid' && inst.receiptId ? (
                      <button
                        onClick={() => onOpenReceiptById(inst.receiptId!)}
                        className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2 py-1 text-[11px] font-bold text-brand-700 hover:bg-brand-100 transition"
                      >
                        <ReceiptIcon className="h-3 w-3" /> {inst.receiptId}
                      </button>
                    ) : (
                      <span className="text-xs text-ink-300">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Complete Itemized Transaction History */}
      <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card">
        <div className="border-b border-ink-100 pb-4">
          <h3 className="font-display text-base font-bold text-ink-900">{t('p.receiptCenter')}</h3>
          <p className="text-xs text-ink-400">All settled payment transactions and issued tax receipts</p>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-ink-50/80 text-ink-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 text-start">Receipt #</th>
                <th className="px-3 py-3 text-start">Date</th>
                <th className="px-3 py-3 text-start">Description</th>
                <th className="px-3 py-3 text-start">Method</th>
                <th className="px-3 py-3 text-end">Amount Paid</th>
                <th className="px-4 py-3 text-end">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-ink-50/50 transition">
                  <td className="px-4 py-3 font-mono font-bold text-brand-700">{p.receiptId}</td>
                  <td className="px-3 py-3 text-ink-600">{formatDate(p.date, lang)}</td>
                  <td className="px-3 py-3 font-semibold text-ink-900">
                    {p.installmentNo === 0 ? 'Down Payment / Booking' : `Installment #${p.installmentNo}`}
                  </td>
                  <td className="px-3 py-3 capitalize text-ink-600">{p.method.replace('_', ' ')}</td>
                  <td className="px-3 py-3 text-end font-bold text-emerald-600">{money(p.amount)}</td>
                  <td className="px-4 py-3 text-end">
                    <button
                      onClick={() => onOpenReceipt(p)}
                      className="btn-outline px-2.5 py-1 text-[11px] font-semibold text-ink-700"
                    >
                      <Download className="h-3 w-3" /> View Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  )
}
