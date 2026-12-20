import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Banknote, Building2, CheckCircle2, CreditCard, DollarSign, Phone, Receipt, Sparkles, X } from 'lucide-react'
import { useStore } from '@/store/useStore'
import { useI18n } from '@/i18n/I18nProvider'
import { useBrand } from '@/content/branding'
import { useSession } from '@/lib/backend'
import { todayStr } from '@/lib/clock'
import type { Contract, Payment, PaymentMethod } from '@/data/types'

interface SimulatedPayModalProps {
  open: boolean
  onClose: () => void
  contract: Contract
  customerId: string
  defaultAmount?: number
  currency: string
  money: (n: number) => string
  onViewReceipt: (p: Payment) => void
}

// What "Pay" does depends on who is looking:
// customer – there is no online payment, so it explains how to pay;
// admin    – records a payment the office has received (saved for real);
// demo     – simulates a payment in the browser only.
export function SimulatedPayModal({ open, onClose, contract, customerId, defaultAmount, currency, money, onViewReceipt }: SimulatedPayModalProps) {
  const { t } = useI18n()
  const brand = useBrand()
  const mode = useSession((s) => s.mode)
  const recordPayment = useStore((s) => s.recordPayment)
  const [method, setMethod] = useState<PaymentMethod>('bank_transfer')
  const [amount, setAmount] = useState<number>(defaultAmount || 0)
  const [createdPayment, setCreatedPayment] = useState<Payment | null>(null)

  useEffect(() => { if (open) setAmount(defaultAmount || 0) }, [open, defaultAmount])

  if (!open) return null

  const handleClose = () => {
    setCreatedPayment(null)
    onClose()
  }

  const handlePay = () => {
    const result = recordPayment({
      contractId: contract.id,
      customerId,
      amount,
      date: todayStr(),
      method,
      reference: mode === 'demo' ? `DEMO-${Date.now().toString().slice(-4)}` : undefined,
      notes: mode === 'demo' ? 'Demo payment (not real)' : 'Recorded from the customer portal by an admin',
    })
    setCreatedPayment(result.payment)
  }

  const header = (title: string, note: string, badge?: string) => (
    <div className="bg-gradient-to-br from-[#0b1a3f] to-[#122452] p-6 text-white">
      <button onClick={handleClose} aria-label="Close" className="absolute end-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white/80 hover:bg-white/20">
        <X className="h-4 w-4" />
      </button>
      {badge && <span className="chip bg-gold-400/20 text-gold-300 ring-1 ring-gold-400/40 text-[10px]"><Sparkles className="h-3 w-3" /> {badge}</span>}
      <h2 className="mt-2 font-display text-2xl font-bold">{title}</h2>
      <p className="text-xs text-white/70">{note}</p>
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#081226]/80 backdrop-blur-sm" onClick={handleClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-float">
        {mode === 'customer' ? (
          <>
            {header('How to pay', `Your next installment: ${money(defaultAmount || 0)}`)}
            <div className="space-y-3 p-6 text-sm text-ink-700">
              <div className="flex gap-3 rounded-2xl border border-ink-100 p-4">
                <Banknote className="h-5 w-5 shrink-0 text-gold-600" />
                <div><p className="font-bold text-ink-900">Bank transfer</p><p className="text-xs text-ink-500">Ask the sales office for the account details, and put your customer number in the transfer note.</p></div>
              </div>
              <div className="flex gap-3 rounded-2xl border border-ink-100 p-4">
                <Building2 className="h-5 w-5 shrink-0 text-gold-600" />
                <div><p className="font-bold text-ink-900">At the sales office</p><p className="text-xs text-ink-500">{brand.address}{brand.officeHours ? ` · ${brand.officeHours}` : ''}</p></div>
              </div>
              {brand.phone && (
                <a href={`tel:${brand.phone.replace(/\s/g, '')}`} className="flex gap-3 rounded-2xl border border-ink-100 p-4 hover:border-gold-300">
                  <Phone className="h-5 w-5 shrink-0 text-gold-600" />
                  <div><p className="font-bold text-ink-900">Questions? Call us</p><p className="text-xs text-ink-500" dir="ltr">{brand.phone}</p></div>
                </a>
              )}
              <p className="pt-1 text-xs text-ink-400">Once the office records your payment, the receipt and new balance appear here.</p>
              <div className="flex justify-end pt-2"><button onClick={handleClose} className="btn-outline">Close</button></div>
            </div>
          </>
        ) : createdPayment ? (
          <>
            {header(mode === 'demo' ? t('p.payNow') : 'Payment recorded', mode === 'demo' ? 'Demo only — nothing is saved.' : 'Saved. The customer sees it the next time they open the portal.', mode === 'demo' ? t('p.simulated') : undefined)}
            <div className="py-8 text-center">
              <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 ring-4 ring-emerald-100"><CheckCircle2 className="h-8 w-8" /></span>
              <p className="text-sm text-ink-500">Receipt <strong className="font-mono text-brand-700">{createdPayment.receiptId}</strong> for <strong>{money(createdPayment.amount)}</strong>.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button onClick={() => { const p = createdPayment; handleClose(); onViewReceipt(p) }} className="btn bg-brand-600 text-white hover:bg-brand-700 shadow-soft"><Receipt className="h-4 w-4" /> {t('p.qa.receipt')}</button>
                <button onClick={handleClose} className="btn-outline">Done</button>
              </div>
            </div>
          </>
        ) : (
          <>
            {mode === 'demo'
              ? header(t('p.payNow'), 'Try a payment: the schedule, balance and receipt update straight away. Nothing is saved.', t('p.simulated'))
              : header('Record a payment', 'Enter money the office has received. This is saved and the customer will see it.')}
            <div className="space-y-4 p-6">
              <div>
                <label className="label" htmlFor="pay-amount">{t('p.installmentAmount')} ({currency})</label>
                <input id="pay-amount" type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="input font-display text-lg font-bold" min={1} step={1000} />
              </div>
              <div>
                <div className="label">{t('p.paymentMethod')}</div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'bank_transfer' as const, label: 'Bank transfer', icon: DollarSign },
                    { id: 'card_pos' as const, label: 'Card', icon: CreditCard },
                    { id: 'cash' as const, label: 'Cash', icon: Receipt },
                  ].map((m) => (
                    <button key={m.id} type="button" onClick={() => setMethod(m.id)} aria-pressed={method === m.id}
                      className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition ${method === m.id ? 'border-gold-500 bg-gold-50/50 text-gold-900 ring-2 ring-gold-400' : 'border-ink-100 bg-white text-ink-600 hover:bg-ink-50'}`}>
                      <m.icon className="h-5 w-5" />
                      <span className="text-xs font-semibold">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button type="button" onClick={handleClose} className="btn-ghost">Cancel</button>
                <button type="button" onClick={handlePay} disabled={amount <= 0} className="btn bg-gradient-to-r from-gold-500 to-gold-600 font-bold text-white shadow-card hover:from-gold-600 hover:to-gold-700 disabled:opacity-50">
                  {mode === 'demo' ? `${t('p.payNow')} · ${money(amount)}` : `Record ${money(amount)}`}
                </button>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  )
}
