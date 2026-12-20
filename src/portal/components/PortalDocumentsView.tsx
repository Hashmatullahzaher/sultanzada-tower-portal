import { motion } from 'framer-motion'
import { Eye, FileSpreadsheet, FileText, LayoutTemplate } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import { formatDate } from '@/lib/format'
import type { Contract, Customer, Unit } from '@/data/types'

interface PortalDocumentsViewProps {
  contract: Contract
  customer: Customer
  unit: Unit
  lang: 'en' | 'fa'
  onViewContract: () => void
  onViewPlan: () => void
  onRequestStatement: () => void
}

export function PortalDocumentsView({
  contract,
  customer,
  unit,
  lang,
  onViewContract,
  onViewPlan,
  onRequestStatement,
}: PortalDocumentsViewProps) {
  const { t } = useI18n()

  const docs = [
    {
      id: 'contract',
      title: t('p.doc.contract'),
      desc: `Property Purchase & Installment Agreement · Ref: ${contract.id}`,
      date: formatDate(contract.signedDate, lang),
      status: 'Executed',
      icon: FileText,
      color: 'bg-gold-50 text-gold-600 ring-gold-200',
      actionLabel: 'View Contract',
      onAction: onViewContract,
    },
    {
      id: 'plan',
      title: t('p.doc.plan'),
      desc: `Floor plan · ${unit.planLabel ? `Plan ${unit.planLabel}` : `Unit ${unit.code}`} (${unit.areaM2} m²)`,
      date: 'Approved Set',
      status: 'Active',
      icon: LayoutTemplate,
      color: 'bg-brand-50 text-brand-600 ring-brand-200',
      actionLabel: 'View Plan',
      onAction: onViewPlan,
    },
    {
      id: 'statement',
      title: t('p.doc.statement'),
      desc: `Certified Ledger of Payments & Outstanding Balance · Customer: ${customer.code}`,
      date: formatDate(new Date().toISOString(), lang),
      status: 'Live',
      icon: FileSpreadsheet,
      color: 'bg-purple-50 text-purple-600 ring-purple-200',
      actionLabel: 'Generate Statement',
      onAction: onRequestStatement,
    },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="border-b border-ink-100 pb-4">
        <h2 className="font-display text-2xl font-extrabold text-ink-900">{t('p.documentsCenter')}</h2>
        <p className="text-xs text-ink-400">
          Official real-estate documents, certified contracts, and ownership records
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {docs.map((doc) => (
          <div
            key={doc.id}
            className="flex flex-col justify-between rounded-3xl border border-ink-100 bg-white p-5 shadow-card transition hover:border-gold-300"
          >
            <div className="flex items-start gap-3.5">
              <span className={`grid h-11 w-11 place-items-center rounded-2xl ring-1 ${doc.color} shrink-0`}>
                <doc.icon className="h-5 w-5" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-ink-900 truncate">{doc.title}</h3>
                  <span className="chip bg-ink-50 text-[9px] font-bold text-ink-600">{doc.status}</span>
                </div>
                <p className="mt-1 text-xs text-ink-500 leading-snug">{doc.desc}</p>
                <div className="mt-2 text-[10px] text-ink-400">Date: {doc.date}</div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-ink-50 pt-3">
              <button
                onClick={doc.onAction}
                className="btn bg-brand-50 text-brand-700 hover:bg-brand-100 px-3 py-1.5 text-xs font-semibold"
              >
                <Eye className="h-3.5 w-3.5" /> {doc.actionLabel}
              </button>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
