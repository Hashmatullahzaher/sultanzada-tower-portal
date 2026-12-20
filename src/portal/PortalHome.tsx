import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Award, Bell, Box, Calendar, Check, ChevronRight,
  CreditCard, Crown, Download, FileText, HardHat, Headphones,
  Layers, Mail, MapPin, Maximize2, Phone, Play,
} from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import { ReceiptModal } from '@/components/ReceiptModal'
import { useBrand } from '@/content/branding'
import { formatDate, monthLabel } from '@/lib/format'
import { useSession } from '@/lib/backend'
import { usePortalData, usePortalNav } from './shared'

// Modals
import { FloorPlanModal } from './components/FloorPlanModal'
import { SimulatedPayModal } from './components/SimulatedPayModal'
import { ConstructionVideoModal } from './components/ConstructionVideoModal'
import { ContractModal } from './components/ContractModal'
import { StatementModal } from './components/StatementModal'
import { SupportModal } from './components/SupportModal'

// Dedicated Tab Views
import { PortalPropertyView } from './components/PortalPropertyView'
import { PortalPaymentsView } from './components/PortalPaymentsView'
import { PortalDocumentsView } from './components/PortalDocumentsView'
import { PortalConstructionView } from './components/PortalConstructionView'
import { PortalSupportView } from './components/PortalSupportView'

import type { ConstructionUpdate, Installment, Payment } from '@/data/types'

const STAGES = [
  { en: 'Foundation', fa: 'فوندیشن' },
  { en: 'Structure', fa: 'اسکلت' },
  { en: 'Facade', fa: 'نمای ساختمان' },
  { en: 'Interior Work', fa: 'کارهای داخلی' },
  { en: 'Handover', fa: 'تحویل' },
]

const METHOD_LABEL: Record<string, string> = { bank_transfer: 'Bank transfer', cash: 'Cash', card_pos: 'Card', cheque: 'Cheque', other: 'Other' }

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
}

function NoRecord() {
  const brand = useBrand()
  return (
    <div className="rounded-2xl border border-[#e2e6ec] bg-white p-12 text-center text-slate-500">
      <h3 className="font-display text-lg font-bold text-[#14233b]">Your apartment is not linked yet</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
        We could not find a contract for this email. Please contact the {brand.brandName} sales office
        {brand.phone ? <> on <span dir="ltr" className="font-semibold">{brand.phone}</span></> : null} so they can link your account.
      </p>
      <p className="mt-2 font-fa text-sm text-slate-400">حساب شما هنوز به آپارتمان وصل نشده است. لطفاً با دفتر فروش تماس بگیرید.</p>
    </div>
  )
}

export function PortalHome() {
  const data = usePortalData()
  const { tab, setTab } = usePortalNav()
  const { lang, toggleLang } = useI18n()
  const brand = useBrand()
  const mode = useSession((s) => s.mode)

  // Modals state
  const [planModalOpen, setPlanModalOpen] = useState(false)
  const [payModalOpen, setPayModalOpen] = useState(false)
  const [videoModalOpen, setVideoModalOpen] = useState(false)
  const [activeVideoUpdate, setActiveVideoUpdate] = useState<ConstructionUpdate | null>(null)
  const [contractModalOpen, setContractModalOpen] = useState(false)
  const [statementModalOpen, setStatementModalOpen] = useState(false)
  const [supportModalOpen, setSupportModalOpen] = useState(false)
  const [selectedReceiptPayment, setSelectedReceiptPayment] = useState<Payment | null>(null)

  if (!data) return <NoRecord />

  const { customer, contract, unit, block, project, sum, payments, updates, overallProgress, money } = data

  const handleOpenVideo = (update: ConstructionUpdate | undefined) => {
    if (!update) return
    setActiveVideoUpdate(update)
    setVideoModalOpen(true)
  }

  const handleOpenReceiptById = (receiptId: string) => {
    const p = payments.find((x) => x.receiptId === receiptId)
    if (p) setSelectedReceiptPayment(p)
  }

  const latestPayment = payments[0]
  const handleLatestReceipt = () => { if (latestPayment) setSelectedReceiptPayment(latestPayment) }

  const photo = customer.photo || brand.images.customerPhoto
  const pct = Math.min(100, Math.max(0, sum.progressPct))
  const next = sum.nextDue
  const nextAmount = next ? next.amount - next.paid : 0
  const nextDate = next ? new Date(`${next.dueDate}T00:00:00Z`) : null
  const lastMethod = latestPayment ? METHOD_LABEL[latestPayment.method] ?? 'Bank transfer' : 'Bank transfer'

  // Installment steps: the down payment, then four installments around the current one.
  const firstOpen = contract.installments.findIndex((i) => i.status !== 'paid')
  const startAt = firstOpen === -1 ? Math.max(0, contract.installments.length - 4) : Math.max(0, Math.min(firstOpen - 1, contract.installments.length - 4))
  const window4: Installment[] = contract.installments.slice(startAt, startAt + 4)
  const steps = [
    { key: 'down', labelEn: 'Down payment', labelFa: 'پیش پرداخت', amount: money(contract.downPayment), state: 'paid' as const },
    ...window4.map((i) => ({
      key: i.id,
      labelEn: `Installment ${i.no}`,
      labelFa: `قسط ${i.no}`,
      amount: money(i.amount),
      state: i.status === 'paid' ? ('paid' as const) : next && i.no === next.no ? ('current' as const) : i.status === 'overdue' ? ('overdue' as const) : ('pending' as const),
    })),
  ]
  const paidSteps = steps.filter((s) => s.state === 'paid').length
  const lineWidth = steps.length > 1 ? Math.min(100, (Math.max(0, paidSteps - 1) / (steps.length - 1)) * 100) : 0

  const latestUpdate = updates[0]
  const stageIndex = latestUpdate ? Math.max(0, STAGES.findIndex((s) => latestUpdate.milestone.toLowerCase().startsWith(s.en.toLowerCase().split(' ')[0]))) : 0

  const describePayment = (p: Payment) => (p.installmentNo === 0 ? 'Down payment' : `Installment ${p.installmentNo}`)

  return (
    <div className="space-y-3 antialiased">
      {/* ── Dashboard Master View ─────────────────────────────────────────── */}
      {tab === 'dashboard' && (
        <div className="space-y-3">
          {/* Banner */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative min-h-[148px] overflow-hidden rounded-2xl bg-[#091526] text-white shadow-card border border-[#e2e6ec]/30 flex flex-col justify-between p-4 sm:p-5"
          >
            <img src={brand.images.hero} alt={brand.brandName} className="absolute inset-0 h-full w-full object-cover object-center brightness-[0.88] contrast-[1.05]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#081226]/95 via-[#081226]/75 to-[#081226]/40 rtl:bg-gradient-to-l" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.25em] text-[#d4af37]">{brand.brandName}</p>
                <h1 className="mt-0.5 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">{brand.heroTitle}</h1>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#f5ebd7] leading-snug">{brand.heroSubtitle}</h2>
                <p className="mt-1 font-fa text-xs font-semibold text-[#f0d48c]">{brand.heroTitleFa}</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-white/85">
                  <MapPin className="h-3.5 w-3.5 text-[#d4af37]" />
                  <span className="font-semibold">{brand.brandName}</span>
                  <span className="text-white/60">{brand.address}</span>
                  <span className="text-white/40">|</span>
                  <span className="font-fa text-white/90">{brand.brandNameFa} · {brand.addressFa}</span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-3 text-end">
                <div className="flex items-center gap-2">
                  <button onClick={toggleLang} className="flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-black/25 px-2.5 text-xs font-bold text-white backdrop-blur hover:bg-white/10 transition" aria-label="Toggle language">
                    <span className={lang === 'en' ? 'text-[#d4af37]' : ''}>EN</span>
                    <span className="text-white/40">|</span>
                    <span lang="fa" className={lang === 'fa' ? 'text-[#d4af37]' : ''}>دری</span>
                  </button>
                  <div className="h-9 w-9 rounded-full ring-2 ring-white overflow-hidden shadow-sm shrink-0 bg-[#d4af37] grid place-items-center">
                    {photo ? <img src={photo} alt={customer.name} className="h-full w-full object-cover" /> : <span className="text-xs font-bold text-[#081426]">{initials(customer.name)}</span>}
                  </div>
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-semibold text-white/90 tracking-wide">{brand.heroNote}</p>
                  <p className="mt-0.5 font-fa text-sm text-[#e6c265] font-semibold">{brand.heroNoteFa}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Row 1: customer + unit, unit plan, payment progress */}
          <div className="grid gap-3 lg:grid-cols-[1fr_1.55fr_1.25fr]">
            <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[258px]">
              <div className="flex items-center gap-3 border-b border-[#edf0f4] pb-2.5">
                <div className="h-12 w-12 rounded-full ring-2 ring-[#2f83d6]/40 overflow-hidden shrink-0 shadow-sm bg-[#fdf8ec] grid place-items-center">
                  {photo ? <img src={photo} alt={customer.name} className="h-full w-full object-cover" /> : <span className="text-sm font-bold text-[#b58a3a]">{initials(customer.name)}</span>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] text-slate-400 font-semibold">Welcome back <span className="font-fa text-slate-400 font-normal">| خوش آمدید</span></p>
                  <h3 className="truncate font-display text-sm font-extrabold text-[#14233b] leading-tight">{customer.name}</h3>
                  {customer.code && <p className="text-xs font-semibold text-[#556980]">{customer.code}</p>}
                  <div className="mt-1">
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#fdf8ec] px-2 py-0.5 text-[9px] font-bold text-[#b58a3a] border border-[#f4ead6]">
                      <Crown className="h-2.5 w-2.5 fill-current" />
                      {customer.kind === 'company' ? 'Corporate Owner' : 'Valued Customer'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <div className="h-28 w-20 rounded-lg overflow-hidden shrink-0 border border-[#e2e6ec]">
                  <img src={brand.images.closeUp} alt={brand.brandName} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2 border-b border-[#f1f4f8] pb-1">
                    <span className="truncate font-bold text-[#14233b]">{brand.brandName}</span>
                    <span className="font-fa text-slate-400 text-[10px]">{brand.brandNameFa}</span>
                  </div>
                  {[
                    ['Building', 'بلوک', block?.name.replace(`${project.name} — `, '') ?? '—'],
                    ['Unit No.', 'شماره واحد', unit.code],
                    ['Unit Type', 'نوع واحد', unit.typeLabel],
                    ['Area', 'مساحت', `${unit.areaM2} m²`],
                  ].map(([en, fa, v]) => (
                    <div key={en} className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-slate-500">{en} <span className="font-fa text-slate-400">{fa}</span></span>
                      <strong className="truncate text-[#14233b]">{v}</strong>
                    </div>
                  ))}
                  <div className="flex items-center justify-between text-[11px] pt-0.5">
                    <span className="text-slate-500">Status <span className="font-fa text-slate-400">وضعیت</span></span>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${sum.overdueCount ? 'text-rose-600' : 'text-[#28a745]'}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${sum.overdueCount ? 'bg-rose-600' : 'bg-[#28a745]'}`} />
                      {sum.remaining === 0 ? 'Fully paid' : sum.overdueCount ? 'Payment overdue' : 'Active'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[258px]">
              <div className="flex items-center justify-between border-b border-[#edf0f4] pb-2 text-xs font-bold text-[#14233b]">
                <div className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-[#b58a3a]" />
                  <span>Your Unit Plan | <span className="font-fa font-normal text-slate-500">پلان واحد شما</span></span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPlanModalOpen(true)} className="flex items-center gap-1 rounded-md border border-[#e2e6ec] bg-[#fbfcfd] px-2 py-0.5 text-[10px] font-semibold text-[#4e5d70] hover:bg-[#f0f3f7]">
                    <Box className="h-3 w-3 text-[#b58a3a]" />
                    <span>View plan <span className="font-fa text-[9px]">نمایش پلان</span></span>
                  </button>
                  <button onClick={() => setPlanModalOpen(true)} className="p-0.5 text-slate-400 hover:text-[#14233b]" aria-label="Expand floor plan">
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div onClick={() => setPlanModalOpen(true)} className="group relative my-1.5 h-[152px] w-full cursor-pointer overflow-hidden rounded-lg bg-[#f8fafc] border border-[#eef1f5] p-1 flex items-center justify-center">
                {unit.planImage ? (
                  <img src={unit.planImage} alt={`Unit ${unit.code} plan`} className="h-full w-full object-contain transition duration-300 group-hover:scale-105" />
                ) : (
                  <div className="text-center text-xs text-slate-400"><Box className="mx-auto mb-1 h-6 w-6" />Floor plan coming soon</div>
                )}
                <div className="absolute bottom-2 end-2 flex flex-col items-center select-none pointer-events-none">
                  <svg viewBox="0 0 24 24" className="h-6 w-6 text-[#14233b]" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <polygon points="12 2 15 12 12 10 9 12" fill="#14233b" />
                    <polygon points="12 22 9 12 12 14 15 12" fill="#cbd5e1" />
                  </svg>
                  <span className="text-[8px] font-black text-[#14233b]">N</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-around gap-x-2 rounded-lg border border-[#e2e6ec] bg-[#f8fafc] py-1 px-2 text-[10px] font-semibold text-[#4e5d70]">
                <span>{unit.planLabel ? `Plan ${unit.planLabel}` : unit.code}</span>
                <span className="text-slate-300">|</span>
                <span>{unit.areaM2} m²</span>
                {unit.bedrooms != null && <><span className="text-slate-300">|</span><span>{unit.bedrooms} Bedrooms</span></>}
                {unit.livingRooms != null && <><span className="text-slate-300">|</span><span>{unit.livingRooms} Living Room{unit.livingRooms === 1 ? '' : 's'}</span></>}
                {unit.bathrooms != null && <><span className="text-slate-300">|</span><span>{unit.bathrooms} Bathrooms</span></>}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[258px]">
              <div className="flex items-center justify-between border-b border-[#edf0f4] pb-2 text-xs font-bold text-[#14233b]">
                <div className="flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-[#b58a3a]" />
                  <span>Payment Progress | <span className="font-fa font-normal text-slate-500">وضعیت پرداخت</span></span>
                </div>
              </div>

              <div className="grid grid-cols-[1.1fr_1.3fr] items-center gap-3 my-1">
                <div className="relative h-[105px] w-[105px] mx-auto">
                  <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="#edf1f6" strokeWidth="10" />
                    <circle cx="50" cy="50" r="40" fill="none" stroke="url(#portalProgressGold)" strokeWidth="10"
                      strokeDasharray={2 * Math.PI * 40} strokeDashoffset={(2 * Math.PI * 40) * (1 - pct / 100)} strokeLinecap="round" />
                    <defs>
                      <linearGradient id="portalProgressGold" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#cca14a" />
                        <stop offset="100%" stopColor="#e5c57b" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-display text-xl font-black text-[#14233b] leading-none">{pct}%</span>
                    <span className="text-[9px] font-bold text-slate-400 mt-0.5">Paid</span>
                    <span className="font-fa text-[8px] text-slate-400">پرداخت شده</span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  {[
                    ['Total Price', 'قیمت کل', money(sum.total)],
                    ['Paid Amount', 'مبلغ پرداخت شده', money(sum.paid)],
                    ['Remaining', 'باقی مانده', money(sum.remaining)],
                  ].map(([en, fa, v]) => (
                    <div key={en}>
                      <div className="text-[10px] text-slate-400">{en} <span className="font-fa">{fa}</span></div>
                      <div className="font-mono font-bold text-sm text-[#14233b]">{v}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl bg-[#0c1a30] text-white p-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-[#d4af37]">
                    <Calendar className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[9px] text-white/70">Next Installment Due <span className="font-fa">قسط بعدی</span></div>
                    {next ? (
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-mono font-black text-sm text-white">{money(nextAmount)}</span>
                        <span className={`text-[10px] font-medium ${next.status === 'overdue' ? 'text-rose-300' : 'text-white/80'}`}>{formatDate(next.dueDate, lang)}{next.status === 'overdue' ? ' · overdue' : ''}</span>
                      </div>
                    ) : <div className="font-bold text-sm">Fully paid ✓</div>}
                  </div>
                </div>
                {next && (
                  <button onClick={() => setPayModalOpen(true)} className="flex shrink-0 items-center gap-1 rounded-lg bg-[#cca14a] px-3 py-1.5 text-xs font-bold text-[#0c1a30] hover:bg-[#e0b75e] transition shadow-sm">
                    <span>{mode === 'customer' ? 'How to pay' : 'Pay Now'}</span>
                    <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Row 2: installment steps, upcoming payment, quick actions */}
          <div className="grid gap-3 lg:grid-cols-[1.55fr_1.1fr_1.1fr]">
            <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[145px]">
              <div className="flex items-center justify-between border-b border-[#edf0f4] pb-2 text-xs font-bold text-[#14233b]">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#b58a3a]" />
                  <span>Installment Plan | <span className="font-fa font-normal text-slate-500">جزئیات اقساط</span></span>
                </div>
                <button onClick={() => setTab('payments')} className="text-[10px] font-bold text-[#2f83d6] hover:underline">
                  View all {contract.installments.length} | <span className="font-fa font-normal">مشاهده کامل &gt;</span>
                </button>
              </div>

              <div className="relative my-auto py-2">
                <div className="absolute top-4 inset-x-8 h-0.5 bg-[#e2e6ec] z-0" />
                <div className="absolute top-4 start-8 h-0.5 bg-[#28a745] z-0" style={{ width: `calc((100% - 4rem) * ${lineWidth / 100})` }} />
                <div className="relative z-10 grid gap-1 text-center" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
                  {steps.map((step, idx) => {
                    const isPaid = step.state === 'paid'
                    const isCurrent = step.state === 'current'
                    const isOverdue = step.state === 'overdue'
                    return (
                      <div key={step.key} className="flex flex-col items-center">
                        <div className={`grid h-7 w-7 place-items-center rounded-full border-2 text-xs font-bold shadow-sm ${
                          isPaid ? 'bg-[#28a745] border-[#28a745] text-white'
                            : isCurrent ? 'bg-[#cca14a] border-[#cca14a] text-white ring-4 ring-[#cca14a]/20'
                            : isOverdue ? 'bg-rose-600 border-rose-600 text-white'
                            : 'bg-white border-slate-300 text-slate-400'}`}>
                          {isPaid ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : idx + 1}
                        </div>
                        <div className="mt-1 leading-tight">
                          <p className="text-[10px] font-bold text-[#14233b]">{step.labelEn}</p>
                          <p className="font-fa text-[8px] text-slate-400">{step.labelFa}</p>
                        </div>
                        <p className="mt-0.5 font-mono text-[10px] font-bold text-[#14233b]">{step.amount}</p>
                        <span className={`mt-0.5 text-[8px] font-bold uppercase ${isPaid ? 'text-[#28a745]' : isCurrent ? 'text-[#cca14a]' : isOverdue ? 'text-rose-600' : 'text-slate-400'}`}>
                          {isCurrent ? 'next' : step.state}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <div onClick={() => next && setPayModalOpen(true)} className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[145px] cursor-pointer hover:border-[#cca14a] transition">
              <div className="flex items-center justify-between border-b border-[#edf0f4] pb-2 text-xs font-bold text-[#14233b]">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#b58a3a]" />
                  <span>Upcoming Payment | <span className="font-fa font-normal text-slate-500">قسط آینده</span></span>
                </div>
                <span className="flex items-center gap-1 text-[9px] text-slate-400"><Bell className="h-3 w-3" />{next ? `Installment ${next.no}` : ''}</span>
              </div>

              {next && nextDate ? (
                <div className="flex items-center gap-3 my-auto">
                  <div className="flex flex-col items-center justify-center rounded-xl border border-[#e2e6ec] bg-[#fbfcfd] h-14 w-14 shrink-0 shadow-sm">
                    <span className="text-base font-black text-[#14233b] leading-none">{nextDate.getUTCDate()}</span>
                    <span className="text-[9px] font-bold text-rose-600 uppercase mt-0.5">{monthLabel(next.dueDate, 'en')}</span>
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div>
                      <div className="text-[9px] text-slate-400">Installment Amount <span className="font-fa">مبلغ قسط</span></div>
                      <div className="font-mono font-black text-sm text-[#14233b]">{money(nextAmount)}</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-400">Payment Method <span className="font-fa">روش پرداخت</span></div>
                      <div className="text-[11px] font-semibold text-[#4e5d70]">{lastMethod}</div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 shrink-0 rtl:rotate-180" />
                </div>
              ) : <p className="my-auto text-sm font-semibold text-[#28a745]">All installments are paid. Thank you!</p>}
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[145px]">
              <div className="border-b border-[#edf0f4] pb-2 text-xs font-bold text-[#14233b]">
                <span>Quick Actions | <span className="font-fa font-normal text-slate-500">دسترسی سریع</span></span>
              </div>
              <div className="grid grid-cols-4 gap-2 my-auto">
                {[
                  { icon: CreditCard, color: 'text-[#2f83d6]', en: mode === 'customer' ? 'How to pay' : 'Pay Now', fa: 'پرداخت', onClick: () => setPayModalOpen(true), disabled: !next },
                  { icon: Download, color: 'text-[#28a745]', en: 'Latest Receipt', fa: 'رسید', onClick: handleLatestReceipt, disabled: !latestPayment },
                  { icon: FileText, color: 'text-[#cca14a]', en: 'View Contract', fa: 'قرارداد', onClick: () => setContractModalOpen(true), disabled: false },
                  { icon: Award, color: 'text-[#9c59b6]', en: 'Statement', fa: 'صورت حساب', onClick: () => setStatementModalOpen(true), disabled: false },
                ].map((a) => (
                  <button key={a.en} onClick={a.onClick} disabled={a.disabled} className="flex flex-col items-center justify-center rounded-xl border border-[#e2e6ec] p-2 hover:bg-[#fbfcfd] hover:border-[#cca14a] transition text-center disabled:opacity-40">
                    <a.icon className={`h-5 w-5 ${a.color} mb-1`} />
                    <span className="text-[10px] font-bold text-[#14233b] truncate w-full">{a.en}</span>
                    <span className="font-fa text-[8px] text-slate-400">{a.fa}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 3: payments, construction, help */}
          <div className="grid gap-3 lg:grid-cols-[1.25fr_1.55fr_1fr]">
            <div className="flex flex-col rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[245px]">
              <div className="flex items-center justify-between border-b border-[#edf0f4] pb-2 text-xs font-bold text-[#14233b]">
                <div className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-[#b58a3a]" />
                  <span>Transaction History | <span className="font-fa font-normal text-slate-500">تاریخچه پرداخت ها</span></span>
                </div>
                <button onClick={() => setTab('payments')} className="text-[10px] font-bold text-[#2f83d6] hover:underline">
                  View All | <span className="font-fa font-normal">مشاهده همه &gt;</span>
                </button>
              </div>

              <div className="overflow-x-auto my-1">
                <table className="w-full text-xs text-start">
                  <thead>
                    <tr className="border-b border-[#edf0f4] text-[9px] text-slate-400 font-semibold">
                      <th className="pb-1 text-start">Date <span className="font-fa font-normal">/ تاریخ</span></th>
                      <th className="pb-1 text-start">Description <span className="font-fa font-normal">/ شرح</span></th>
                      <th className="pb-1 text-start">Amount <span className="font-fa font-normal">/ مبلغ</span></th>
                      <th className="pb-1 text-end">Receipt <span className="font-fa font-normal">/ رسید</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f5f6f8]">
                    {payments.slice(0, 5).map((p) => (
                      <tr key={p.id} onClick={() => setSelectedReceiptPayment(p)} className="cursor-pointer hover:bg-[#f8fafc] transition">
                        <td className="py-2 text-[10px] text-[#4e5d70] whitespace-nowrap">{formatDate(p.date, lang)}</td>
                        <td className="py-2 text-[10px] font-semibold text-[#14233b] whitespace-nowrap">{describePayment(p)}</td>
                        <td className="py-2 text-[10px] font-bold text-[#14233b] whitespace-nowrap">{money(p.amount)}</td>
                        <td className="py-2 text-end">
                          <button onClick={(e) => { e.stopPropagation(); setSelectedReceiptPayment(p) }} className="p-1 rounded text-slate-400 hover:text-[#14233b] hover:bg-slate-100" aria-label={`Receipt ${p.receiptId}`}>
                            <Download className="h-3 w-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {payments.length === 0 && <p className="py-6 text-center text-xs text-slate-400">No payments recorded yet.</p>}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[245px]">
              <div className="flex items-center justify-between border-b border-[#edf0f4] pb-2 text-xs font-bold text-[#14233b]">
                <div className="flex items-center gap-1.5">
                  <HardHat className="h-3.5 w-3.5 text-[#b58a3a]" />
                  <span>Construction Progress | <span className="font-fa font-normal text-slate-500">پیشرفت ساخت</span></span>
                </div>
                <button onClick={() => setTab('construction')} className="text-[10px] font-bold text-[#2f83d6] hover:underline">
                  View More | <span className="font-fa font-normal">مشاهده بیشتر &gt;</span>
                </button>
              </div>

              <div className="grid grid-cols-[1.4fr_1fr] gap-3 items-center my-1">
                <div>
                  <div onClick={() => handleOpenVideo(latestUpdate)} className="group relative h-[120px] w-full cursor-pointer overflow-hidden rounded-lg bg-[#0b1728]">
                    <img src={latestUpdate?.thumbnailUrl || brand.images.construction} alt="Construction site" className="h-full w-full object-cover brightness-[0.88] transition duration-300 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                    {latestUpdate?.videoUrl && (
                      <div className="absolute inset-0 grid place-items-center">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-[#0b1728] shadow-md transition group-hover:scale-110"><Play className="h-4 w-4 fill-current ps-0.5" /></span>
                      </div>
                    )}
                    <div className="absolute bottom-2 start-2 text-white">
                      <p className="text-[10px] font-bold">{latestUpdate ? monthLabel(latestUpdate.date, lang) : 'No updates yet'}</p>
                      <p className="text-[9px] text-white/80">Latest Update <span className="font-fa">آخرین بروزرسانی</span></p>
                    </div>
                  </div>
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-[10px] font-bold text-[#14233b] mb-1">
                      <span>Overall Progress</span>
                      <span className="font-mono">{overallProgress}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#edf0f4]">
                      <div className="h-full bg-[#cca14a] rounded-full" style={{ width: `${overallProgress}%` }} />
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-[10px]">
                  {STAGES.map((s, i) => {
                    const done = overallProgress >= 100 || i < stageIndex
                    const current = !done && i === stageIndex
                    return (
                      <div key={s.en} className="flex items-center gap-2">
                        {done ? (
                          <span className="grid h-4 w-4 place-items-center rounded-full bg-[#28a745] text-white"><Check className="h-2.5 w-2.5 stroke-[3]" /></span>
                        ) : current ? (
                          <span className="grid h-4 w-4 place-items-center rounded-full bg-[#cca14a] text-white ring-2 ring-[#cca14a]/30"><span className="h-1.5 w-1.5 rounded-full bg-white" /></span>
                        ) : (
                          <span className="grid h-4 w-4 place-items-center rounded-full border border-slate-300" />
                        )}
                        <div>
                          <span className={done || current ? 'font-bold text-[#14233b]' : 'font-semibold text-slate-400'}>{s.en}</span>
                          <span className="block font-fa text-[8px] text-slate-400">{s.fa}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[245px]">
              <div className="border-b border-[#edf0f4] pb-2 text-xs font-bold text-[#14233b]">
                <div className="flex items-center gap-1.5">
                  <Headphones className="h-3.5 w-3.5 text-[#b58a3a]" />
                  <span>Need Help? | <span className="font-fa font-normal text-slate-500">به کمک نیاز دارید؟</span></span>
                </div>
              </div>

              <div className="space-y-2 my-auto">
                <p className="text-[10px] text-slate-500 leading-tight">
                  Your advisor{customer.agent ? <>: <strong className="text-[#14233b]">{customer.agent}</strong></> : null}<br />
                  <span className="font-fa text-slate-400 text-[9px]">تیم ما آماده پاسخگویی به شما است</span>
                </p>
                <button onClick={() => setSupportModalOpen(true)} className="flex w-full items-center justify-between rounded-xl bg-[#cca14a] px-3 py-2 text-xs font-bold text-[#0c1a30] hover:bg-[#e0b75e] transition shadow-sm">
                  <span>Contact Support <span className="font-fa font-normal">| تماس با پشتیبانی</span></span>
                  <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </button>
                <div className="space-y-1 pt-1 text-[10px] text-slate-600">
                  {[brand.phone, brand.phone2].filter(Boolean).map((ph) => (
                    <a key={ph} href={`tel:${ph.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-[#14233b]"><Phone className="h-3 w-3 text-[#cca14a]" /><span className="font-mono" dir="ltr">{ph}</span></a>
                  ))}
                  {brand.email && <a href={`mailto:${brand.email}`} className="flex items-center gap-2 hover:text-[#14233b]"><Mail className="h-3 w-3 text-[#cca14a]" /><span>{brand.email}</span></a>}
                  <div className="flex items-center gap-2"><MapPin className="h-3 w-3 text-[#cca14a]" /><span>{brand.address} <span className="font-fa">{brand.addressFa}</span></span></div>
                </div>
              </div>

              <div className="rounded-lg border border-[#e2e6ec] bg-[#f8fafc] p-2 text-center text-[9px] text-slate-500">
                <p className="font-bold text-[#14233b]">{brand.motto}</p>
                <p className="font-fa text-[#cca14a]">{brand.mottoFa}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab View: My Property ─────────────────────────────────────────── */}
      {tab === 'property' && (
        <PortalPropertyView
          unit={unit}
          block={block}
          project={project}
          onOpenPlan={() => setPlanModalOpen(true)}
          onOpenContract={() => setContractModalOpen(true)}
        />
      )}

      {/* ── Tab View: Payments ────────────────────────────────────────────── */}
      {tab === 'payments' && (
        <PortalPaymentsView
          contract={contract}
          sum={sum}
          payments={payments}
          money={money}
          lang={lang}
          onPayNow={() => setPayModalOpen(true)}
          onOpenReceipt={(p) => setSelectedReceiptPayment(p)}
          onOpenReceiptById={handleOpenReceiptById}
        />
      )}

      {/* ── Tab View: Documents ───────────────────────────────────────────── */}
      {tab === 'documents' && (
        <PortalDocumentsView
          contract={contract}
          customer={customer}
          unit={unit}
          lang={lang}
          onViewContract={() => setContractModalOpen(true)}
          onViewPlan={() => setPlanModalOpen(true)}
          onRequestStatement={() => setStatementModalOpen(true)}
        />
      )}

      {/* ── Tab View: Construction ────────────────────────────────────────── */}
      {tab === 'construction' && (
        <PortalConstructionView
          updates={updates}
          overallProgress={overallProgress}
          lang={lang}
          onPlayVideo={handleOpenVideo}
        />
      )}

      {/* ── Tab View: Support ─────────────────────────────────────────────── */}
      {tab === 'support' && (
        <PortalSupportView
          customer={customer}
          onOpenMessageModal={() => setSupportModalOpen(true)}
        />
      )}

      {/* ── Modals ────────────────────────────────────────────────────────── */}

      {/* Fullscreen 3D Unit Plan Lightbox */}
      <FloorPlanModal
        open={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        unit={unit}
      />

      {/* Simulated Live Demo Payment Modal */}
      <SimulatedPayModal
        open={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        contract={contract}
        customerId={customer.id}
        defaultAmount={next ? nextAmount : 0}
        currency={project.currency}
        money={money}
        onViewReceipt={(p) => setSelectedReceiptPayment(p)}
      />

      {/* Monthly Construction Video Player Modal */}
      <ConstructionVideoModal
        open={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
        update={activeVideoUpdate || updates[0]}
        lang={lang}
      />

      {/* Digital Property Ownership Contract Modal */}
      <ContractModal
        open={contractModalOpen}
        onClose={() => setContractModalOpen(false)}
        contract={contract}
        customer={customer}
        unit={unit}
        project={project}
        money={money}
      />

      {/* Certified Account Ledger Statement Modal */}
      <StatementModal
        open={statementModalOpen}
        onClose={() => setStatementModalOpen(false)}
        customer={customer}
        unit={unit}
        sum={sum}
        payments={payments}
        money={money}
      />

      {/* Sales Officer Direct Inquiry Modal */}
      <SupportModal
        open={supportModalOpen}
        onClose={() => setSupportModalOpen(false)}
        customerName={customer.name}
        agentName={customer.agent}
      />

      {/* Shared Stamped Receipt Viewer Modal */}
      {selectedReceiptPayment && (
        <ReceiptModal
          open={!!selectedReceiptPayment}
          onClose={() => setSelectedReceiptPayment(null)}
          payment={selectedReceiptPayment}
        />
      )}
    </div>
  )
}
