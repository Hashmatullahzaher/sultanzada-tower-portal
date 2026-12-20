import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import {
  Banknote, BarChart3, Bath, BedDouble, Building2, Calendar,
  Car, Check, ChevronDown, ChevronLeft, ChevronRight, ExternalLink,
  FileText, Play, Plus, Users, Wallet,
} from 'lucide-react'
import { useStore } from '@/store/useStore'
import { CustomerFormModal } from '@/components/CustomerFormModal'
import { RecordPaymentModal } from '@/components/RecordPaymentModal'
import { ReceiptModal } from '@/components/ReceiptModal'
import type { Payment } from '@/data/types'
import { useBrand } from '@/content/branding'
import { todayStr } from '@/lib/clock'
import { contractSummary } from '@/lib/selectors'
import { compactMoney, formatDate, formatMoney } from '@/lib/format'

export function Dashboard() {
  const state = useStore()
  const navigate = useNavigate()
  const projectId = state.activeProjectId
  const project = state.projects.find((item) => item.id === projectId) ?? state.projects[0]

  // Modals
  const [customerOpen, setCustomerOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)

  // Carousel index for featured units
  const [featuredOffset, setFeaturedOffset] = useState(0)

  // Carousel index for construction thumbnails
  const [constructionOffset, setConstructionOffset] = useState(0)

  const handlePaymentSuccess = (payment: Payment) => {
    setSelectedPayment(payment)
    setReceiptOpen(true)
  }

  const openReceipt = (payment: Payment) => {
    setSelectedPayment(payment)
    setReceiptOpen(true)
  }

  const brand = useBrand()
  const cur = project?.currency ?? 'AFN'
  const money = (n: number) => formatMoney(n, cur)
  const units = state.units.filter((u) => u.projectId === project?.id)
  const customers = state.customers.filter((c) => c.projectId === project?.id)
  const contracts = state.contracts.filter((c) => c.projectId === project?.id)
  const contractIds = new Set(contracts.map((c) => c.id))
  const payments = state.payments.filter((p) => contractIds.has(p.contractId))
  const received = contracts.reduce((s, c) => s + contractSummary(c).paid, 0)
  const nameOf = (id: string) => state.customers.find((c) => c.id === id)?.name ?? '—'
  const unitCodeOf = (contractId: string) => {
    const c = contracts.find((x) => x.id === contractId)
    return state.units.find((u) => u.id === c?.unitId)?.code ?? '—'
  }

  const statusTone = { available: 'green', reserved: 'gold', under_contract: 'gold', sold: 'gold', on_hold: 'gold' } as const
  const statusFa = { available: 'موجود', reserved: 'رزرو شده', under_contract: 'تحت قرارداد', sold: 'فروخته شده', on_hold: 'متوقف' } as const
  const statusEn = { available: 'Available', reserved: 'Reserved', under_contract: 'Under contract', sold: 'Sold', on_hold: 'On hold' } as const
  const featuredUnitsData = units
    .filter((u) => u.kind !== 'parking' && u.kind !== 'amenity')
    .sort((a, b) => (a.status === 'available' ? 0 : 1) - (b.status === 'available' ? 0 : 1) || b.price - a.price)
    .slice(0, 8)
    .map((u) => ({
      id: u.id,
      title: `Unit ${u.code}`,
      area: `${u.areaM2} m²`,
      image: u.planImage || brand.images.day,
      beds: u.bedrooms ?? 0,
      baths: u.bathrooms ?? 0,
      cars: 1,
      price: compactMoney(u.price, cur),
      status: statusEn[u.status],
      statusFa: statusFa[u.status],
      tone: statusTone[u.status],
    }))

  const recentPayments = [...payments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  const recentReceiptsData = recentPayments.map((p) => ({
    id: p.id, payment: p, date: formatDate(p.date), customer: nameOf(p.customerId), unit: unitCodeOf(p.contractId), amount: money(p.amount), status: 'Received',
  }))

  const paymentScheduleData = contracts
    .map((c) => ({ c, next: contractSummary(c).nextDue }))
    .filter((x) => x.next)
    .sort((a, b) => a.next!.dueDate.localeCompare(b.next!.dueDate))
    .slice(0, 5)
    .map(({ c, next }) => ({
      id: c.id, unit: unitCodeOf(c.id), customer: nameOf(c.customerId), nextDate: formatDate(next!.dueDate),
      amount: money(next!.amount - next!.paid), status: next!.status === 'overdue' ? 'Overdue' : 'Upcoming',
    }))

  const withOverdue = contracts.filter((c) => contractSummary(c).overdueCount > 0).length
  const fullyPaid = contracts.filter((c) => contractSummary(c).remaining === 0).length
  const withContract = new Set(contracts.map((c) => c.customerId))
  const customerSummaryData = [
    { name: 'Active', labelEn: `With contract (${withContract.size})`, labelFa: 'با قرارداد', value: withContract.size, color: '#31b66b' },
    { name: 'Pending', labelEn: `No contract yet (${customers.length - withContract.size})`, labelFa: 'بدون قرارداد', value: customers.length - withContract.size, color: '#2f83d6' },
  ]
  const contractStatusData = [
    { name: 'On track', labelEn: `On track (${contracts.length - withOverdue - fullyPaid})`, labelFa: 'منظم', value: contracts.length - withOverdue - fullyPaid, color: '#31b66b' },
    { name: 'Overdue', labelEn: `Overdue (${withOverdue})`, labelFa: 'معوق', value: withOverdue, color: '#e25b5b' },
    { name: 'Completed', labelEn: `Fully paid (${fullyPaid})`, labelFa: 'تکمیل شده', value: fullyPaid, color: '#e6bd53' },
  ]

  const updates = state.constructionUpdates
    .filter((u) => u.projectId === project?.id && u.published)
    .sort((a, b) => b.date.localeCompare(a.date))
  const latestUpdate = updates[0]
  const sitePhotos = [...updates.map((u) => u.thumbnailUrl), ...brand.gallery].filter(Boolean)

  if (!project) return null

  return (
    <div className="space-y-3 pb-2 antialiased">
      {/* ═════════════════════════════════════════════════════════════════════════
          ROW 1: Large Architectural Hero (Left) + Project, KPIs & Actions (Right)
      ═════════════════════════════════════════════════════════════════════════ */}
      <div className="grid gap-3 xl:grid-cols-[1.28fr_1fr]">
        {/* Left: Real Architectural Exterior Night Render Hero Card */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative min-h-[258px] overflow-hidden rounded-2xl bg-[#091526] text-white shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-[#e2e6ec]/30 flex flex-col justify-between p-6"
        >
          <img
            src={brand.images.hero}
            alt={brand.brandName}
            className="absolute inset-0 h-full w-full object-cover brightness-[0.88] contrast-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#081525]/92 via-[#081525]/45 to-[#081525]/85 rtl:bg-gradient-to-l" />

          {/* Top Title & Slogan Row */}
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                {brand.brandName}
              </h1>
              <p className="mt-1 text-xs font-semibold text-white/90">
                {brand.heroSubtitle}
              </p>
              <p className="font-fa text-xs font-semibold text-[#f0d48c]">
                {brand.brandNameFa}
              </p>
              <div className="mt-2 h-0.5 w-11 bg-[#e5c16f] rounded-full" />
            </div>

            <div className="text-end">
              <p className="text-xs font-semibold text-white/90">
                {brand.motto}
              </p>
              <p className="mt-0.5 font-fa text-[11px] font-medium text-[#f0d48c]">
                {brand.mottoFa}
              </p>
              <div className="mt-2 h-0.5 w-9 bg-[#e5c16f] rounded-full ms-auto" />
            </div>
          </div>

          {/* Bottom Features Row */}
          <div className="relative flex items-end justify-between gap-4 pt-4 border-t border-white/10">
            <div>
              <p className="text-xs font-bold text-white">{brand.heroTitle}</p>
              <p className="text-[11px] text-white/80 font-medium">{brand.heroNote}</p>
            </div>
            <div className="text-end font-fa">
              <p className="text-xs font-bold text-white">{brand.heroTitleFa}</p>
              <p className="text-[11px] text-[#f0d48c] font-medium">{brand.heroNoteFa}</p>
            </div>
          </div>
        </motion.section>

        {/* Right: 3-Row Vertical Command Block */}
        <div className="flex flex-col justify-between gap-2.5">
          {/* Sub-row 1: Current Project (Left) + Date Card (Right) */}
          <div className="grid grid-cols-[1.5fr_1fr] gap-2.5">
            {/* Current Project Card */}
            <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-2.5 shadow-sm">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#556980]">
                <span>Current Project | <span className="font-fa font-normal">پروژه فعلی</span></span>
              </div>
              <div className="mt-1 flex items-center gap-2.5">
                <img src={brand.images.closeUp} alt="Project" className="h-10 w-14 rounded-lg object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <select
                    value={projectId}
                    onChange={(event) => state.setActiveProject(event.target.value)}
                    aria-label="Select Project"
                    className="w-full bg-transparent text-sm font-extrabold text-[#14233b] outline-none cursor-pointer"
                  >
                    {state.projects.map((item) => <option key={item.id} value={item.id}>{item.name.replace(' — Demo', '')}</option>)}
                  </select>
                  <p className="truncate text-xs text-[#738397] font-medium">{project.city}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-[#738397] shrink-0" />
              </div>
            </div>

            {/* Date Card */}
            <div className="flex items-center gap-2.5 rounded-xl border border-[#e2e6ec] bg-white p-2.5 shadow-sm">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#edf3fa] text-[#244566]">
                <Calendar className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-xs font-bold text-[#14233b]">{new Date(`${todayStr()}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</p>
                <p className="mt-0.5 truncate font-fa text-[10px] text-slate-500 font-medium">{new Date(`${todayStr()}T12:00:00`).toLocaleDateString('fa-AF-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
            </div>
          </div>

          {/* Sub-row 2: 4 Metric Cards in 1 Row */}
          <div className="grid grid-cols-4 gap-2">
            {/* Total Units */}
            <MetricCard
              icon={<Building2 className="h-4 w-4 text-[#2f83d6]" />}
              iconBg="bg-[#e6f0fa]"
              labelEn="Total Units"
              labelFa="مجموع واحدها"
              value={String(units.length)}
              trend=""
            />
            {/* Customers */}
            <MetricCard
              icon={<Users className="h-4 w-4 text-[#1ba1e2]" />}
              iconBg="bg-[#eaf4fb]"
              labelEn="Customers"
              labelFa="مشتریان"
              value={String(customers.length)}
              trend=""
            />
            {/* Active Contracts */}
            <MetricCard
              icon={<FileText className="h-4 w-4 text-[#d8a937]" />}
              iconBg="bg-[#fbf4e6]"
              labelEn="Active Contracts"
              labelFa="قرارداد های فعال"
              value={String(contracts.length)}
              trend=""
            />
            {/* Total Receipts */}
            <MetricCard
              icon={<Wallet className="h-4 w-4 text-[#31b66b]" />}
              iconBg="bg-[#e8f6ed]"
              labelEn="Total Receipts"
              labelFa="مجموع وصولی ها"
              value={compactMoney(received, cur)}
              trend=""
            />
          </div>

          {/* Sub-row 3: 4 Quick Action Buttons */}
          <div className="grid grid-cols-4 gap-2">
            <button
              onClick={() => setCustomerOpen(true)}
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#c89c4d] px-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#b58a3a]"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={3} />
              <div className="leading-tight text-start">
                <span className="block text-[11px]">Add Customer</span>
                <span className="block font-fa text-[9px] font-normal text-white/90">ثبت مشتری</span>
              </div>
            </button>

            <button
              onClick={() => navigate('/app/inventory')}
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#213b5a] px-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#182c44]"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={3} />
              <div className="leading-tight text-start">
                <span className="block text-[11px]">Add Unit</span>
                <span className="block font-fa text-[9px] font-normal text-white/90">ثبت واحد</span>
              </div>
            </button>

            <button
              onClick={() => setPaymentOpen(true)}
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#198754] px-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#136c43]"
            >
              <Banknote className="h-3.5 w-3.5" strokeWidth={2.5} />
              <div className="leading-tight text-start">
                <span className="block text-[11px]">Record Payment</span>
                <span className="block font-fa text-[9px] font-normal text-white/90">ثبت پرداخت</span>
              </div>
            </button>

            <button
              onClick={() => navigate('/app/reports')}
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#3d4958] px-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#2d3744]"
            >
              <BarChart3 className="h-3.5 w-3.5" strokeWidth={2.5} />
              <div className="leading-tight text-start">
                <span className="block text-[11px]">View Reports</span>
                <span className="block font-fa text-[9px] font-normal text-white/90">مشاهده گزارش ها</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════════════════
          ROW 2: Floor Structure (Col 1) + Featured Units (Col 2) + Recent Receipts (Col 3)
      ═════════════════════════════════════════════════════════════════════════ */}
      <div className="grid gap-3 xl:grid-cols-[1fr_1.55fr_1.25fr]">
        {/* Card 1: Floor Structure | ساختار طبقات */}
        <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[270px]">
          <div className="flex items-center justify-between border-b border-[#edf0f4] pb-2 text-xs font-bold text-[#14233b]">
            <span>Floor Structure | <span className="font-fa font-normal text-slate-500">ساختار طبقات</span></span>
            <span className="flex items-center gap-1 rounded border border-[#e2e6ec] bg-[#fbfcfd] px-2 py-0.5 text-[10px] font-semibold text-[#4e5d70]">
              {state.blocks.find((b) => b.projectId === project.id)?.name ?? 'Main building'} <ChevronDown className="h-3 w-3" />
            </span>
          </div>

          <div className="my-2 grid grid-cols-[1.1fr_1fr] items-center gap-3">
            {/* Colorful Master Floor Plan Diagram */}
            <div className="relative h-[160px] overflow-hidden rounded-lg border border-[#e2e6ec] bg-[#f7f9fc] p-1 flex items-center justify-center">
              <ColoredFloorPlanSvg />
            </div>

            {/* Floor Count & Legend */}
            <div className="flex flex-col justify-between h-full py-0.5">
              <div>
                <p className="text-sm font-black text-[#14233b]">{state.floors.filter((f) => f.projectId === project.id).length} Floors</p>
                <p className="font-fa text-[10px] text-slate-500">طبقات</p>
              </div>

              <div className="space-y-1 my-1.5 text-[10px]">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#31b66b]" />
                  <span className="font-semibold text-[#14233b]">4 Bedroom</span>
                  <span className="font-fa text-slate-400 text-[9px]">چهار خواب</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#2f83d6]" />
                  <span className="font-semibold text-[#14233b]">3 Bedroom</span>
                  <span className="font-fa text-slate-400 text-[9px]">سه خواب</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#e6bd53]" />
                  <span className="font-semibold text-[#14233b]">2 Bedroom</span>
                  <span className="font-fa text-slate-400 text-[9px]">دو خواب</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#9c59b6]" />
                  <span className="font-semibold text-[#14233b]">1 Bedroom</span>
                  <span className="font-fa text-slate-400 text-[9px]">یک خواب</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#e25b5b]" />
                  <span className="font-semibold text-[#14233b]">Commercial</span>
                  <span className="font-fa text-slate-400 text-[9px]">تجاری</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#8c9ba5]" />
                  <span className="font-semibold text-[#14233b]">Services</span>
                  <span className="font-fa text-slate-400 text-[9px]">خدمات</span>
                </div>
              </div>

              <Link
                to="/app/inventory"
                className="flex items-center justify-between rounded-lg bg-[#c89c4d] px-2.5 py-1 text-[10px] font-bold text-white transition hover:bg-[#b58a3a]"
              >
                <div className="leading-tight text-start">
                  <span className="block">View Full Floor Plan</span>
                  <span className="block font-fa text-[9px] font-normal text-white/90">مشاهده پلان کامل</span>
                </div>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 ms-1" />
              </Link>
            </div>
          </div>
        </div>

        {/* Card 2: Featured Units | واحد های ویژه */}
        <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[270px]">
          <div className="flex items-center justify-between border-b border-[#edf0f4] pb-2 text-xs font-bold text-[#14233b]">
            <span>Featured Units | <span className="font-fa font-normal text-slate-500">واحد های ویژه</span></span>
            <div className="flex items-center gap-2">
              <Link to="/app/inventory" className="text-[10px] font-bold text-[#2f83d6] hover:underline">
                View All Units | <span className="font-fa font-normal">مشاهده همه</span>
              </Link>
            </div>
          </div>

          {/* Carousel View with 3 Unit Cards */}
          <div className="relative my-2 flex items-center">
            <button
              onClick={() => setFeaturedOffset((prev) => Math.max(0, prev - 1))}
              disabled={featuredOffset === 0}
              className="absolute -start-2 z-10 grid h-6 w-6 place-items-center rounded-full bg-white border border-[#e2e6ec] shadow-sm text-slate-500 disabled:opacity-30"
              aria-label="Previous unit"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <div className="grid grid-cols-3 gap-2 w-full px-2">
              {featuredUnitsData.slice(featuredOffset, featuredOffset + 3).map((unit) => (
                <div key={unit.id} className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-2 text-start">
                  <div>
                    <div className="h-20 w-full overflow-hidden rounded-lg bg-[#f5f6f8] p-1 flex items-center justify-center">
                      <img src={unit.image} alt={unit.title} className="h-full w-full object-contain transition duration-300 hover:scale-105" />
                    </div>
                    <p className="mt-1.5 truncate text-[11px] font-bold text-[#14233b]">{unit.title}</p>
                    <p className="text-[10px] text-slate-400 font-medium">{unit.area}</p>
                    <div className="mt-1 flex items-center gap-2 text-[9px] text-[#556980]">
                      <span className="flex items-center gap-0.5"><BedDouble className="h-2.5 w-2.5" /> {unit.beds}</span>
                      <span className="flex items-center gap-0.5"><Bath className="h-2.5 w-2.5" /> {unit.baths}</span>
                      <span className="flex items-center gap-0.5"><Car className="h-2.5 w-2.5" /> {unit.cars}</span>
                    </div>
                  </div>
                  <div className="mt-2 border-t border-[#f0f2f5] pt-1.5 flex items-center justify-between">
                    <span className="text-xs font-black text-[#14233b]">{unit.price}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[8px] font-bold ${unit.tone === 'green' ? 'bg-[#e8f6ed] text-[#28a745]' : 'bg-[#fef7e7] text-[#d8a937]'}`}>
                      {unit.status} <span className="font-fa font-normal">/ {unit.statusFa}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setFeaturedOffset((prev) => Math.min(featuredUnitsData.length - 3, prev + 1))}
              disabled={featuredOffset >= featuredUnitsData.length - 3}
              className="absolute -end-2 z-10 grid h-6 w-6 place-items-center rounded-full bg-white border border-[#e2e6ec] shadow-sm text-slate-500 disabled:opacity-30"
              aria-label="Next unit"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Card 3: Recent Receipts | آخرین وصولی ها */}
        <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[270px]">
          <div className="flex items-center justify-between border-b border-[#edf0f4] pb-2 text-xs font-bold text-[#14233b]">
            <span>Recent Receipts | <span className="font-fa font-normal text-slate-500">آخرین وصولی ها</span></span>
            <Link to="/app/finance" className="text-[10px] font-bold text-[#2f83d6] hover:underline">
              View All | <span className="font-fa font-normal">مشاهده همه</span>
            </Link>
          </div>

          <div className="overflow-x-auto my-1">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-[#edf0f4] text-[10px] text-slate-400 font-semibold">
                  <th className="pb-1.5 text-start">Date <span className="font-fa font-normal">/ تاریخ</span></th>
                  <th className="pb-1.5 text-start">Customer <span className="font-fa font-normal">/ مشتری</span></th>
                  <th className="pb-1.5 text-start">Unit <span className="font-fa font-normal">/ واحد</span></th>
                  <th className="pb-1.5 text-start">Amount <span className="font-fa font-normal">/ مبلغ</span></th>
                  <th className="pb-1.5 text-end">Status <span className="font-fa font-normal">/ وضعیت</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5f6f8]">
                {recentReceiptsData.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => openReceipt(row.payment)}
                    className="cursor-pointer hover:bg-[#f8fafc] transition"
                  >
                    <td className="py-2 text-[11px] text-[#4e5d70] whitespace-nowrap">{row.date}</td>
                    <td className="py-2 text-[11px] font-bold text-[#14233b] whitespace-nowrap">{row.customer}</td>
                    <td className="py-2 text-[11px] font-semibold text-[#4e5d70]">{row.unit}</td>
                    <td className="py-2 text-[11px] font-black text-[#14233b] whitespace-nowrap">{row.amount}</td>
                    <td className="py-2 text-end">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f6ed] px-2 py-0.5 text-[9px] font-bold text-[#28a745]">
                        <Check className="h-2.5 w-2.5" /> Received
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════════════════
          ROW 3: Customer Summary (Col 1) + Contract Status (Col 2) + Payment Schedule (Col 3) + Construction (Col 4)
      ═════════════════════════════════════════════════════════════════════════ */}
      <div className="grid gap-3 xl:grid-cols-[1fr_1fr_1.85fr_1.35fr]">
        {/* Card 1: Customer Summary | خلاصه مشتریان */}
        <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[245px]">
          <div className="border-b border-[#edf0f4] pb-1.5 text-xs font-bold text-[#14233b]">
            <span>Customer Summary | <span className="font-fa font-normal text-slate-500">خلاصه مشتریان</span></span>
          </div>

          <div className="grid grid-cols-[1.1fr_1.1fr] items-center gap-2 my-auto">
            {/* Donut with center 128 */}
            <div className="relative h-[110px] w-[110px] mx-auto">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={customerSummaryData} dataKey="value" innerRadius={36} outerRadius={50} paddingAngle={2} stroke="none">
                    {customerSummaryData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e6ec', fontSize: 10, padding: 4 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-base font-black text-[#14233b] leading-none">{customers.length}</span>
                <span className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">Customers</span>
                <span className="font-fa text-[8px] text-slate-400">مشتری</span>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-1.5 text-[10px]">
              {customerSummaryData.map((item) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ background: item.color }} />
                  <span className="text-[#14233b] font-semibold">{item.labelEn}</span>
                  <span className="font-fa text-slate-400 ms-auto text-[9px]">{item.labelFa}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Contract Status | وضعیت قرارداد ها */}
        <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[245px]">
          <div className="border-b border-[#edf0f4] pb-1.5 text-xs font-bold text-[#14233b]">
            <span>Contract Status | <span className="font-fa font-normal text-slate-500">وضعیت قرارداد ها</span></span>
          </div>

          <div className="grid grid-cols-[1.1fr_1.1fr] items-center gap-2 my-auto">
            {/* Donut with center 96 */}
            <div className="relative h-[110px] w-[110px] mx-auto">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={contractStatusData} dataKey="value" innerRadius={36} outerRadius={50} paddingAngle={2} stroke="none">
                    {contractStatusData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e6ec', fontSize: 10, padding: 4 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-base font-black text-[#14233b] leading-none">{contracts.length}</span>
                <span className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">Contracts</span>
                <span className="font-fa text-[8px] text-slate-400">قرارداد</span>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-1.5 text-[10px]">
              {contractStatusData.map((item) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ background: item.color }} />
                  <span className="text-[#14233b] font-semibold">{item.labelEn}</span>
                  <span className="font-fa text-slate-400 ms-auto text-[9px]">{item.labelFa}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 3: Payment Schedule | جدول پرداخت ها */}
        <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[245px]">
          <div className="flex items-center justify-between border-b border-[#edf0f4] pb-1.5 text-xs font-bold text-[#14233b]">
            <span>Payment Schedule | <span className="font-fa font-normal text-slate-500">جدول پرداخت ها</span></span>
            <Link to="/app/finance" className="text-[10px] font-bold text-[#2f83d6] hover:underline">
              View All | <span className="font-fa font-normal">مشاهده همه</span>
            </Link>
          </div>

          <div className="overflow-x-auto my-1">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-[#edf0f4] text-[10px] text-slate-400 font-semibold">
                  <th className="pb-1 text-start">Unit <span className="font-fa font-normal">/ واحد</span></th>
                  <th className="pb-1 text-start">Customer <span className="font-fa font-normal">/ مشتری</span></th>
                  <th className="pb-1 text-start">Next Payment <span className="font-fa font-normal">/ پرداخت بعدی</span></th>
                  <th className="pb-1 text-start">Amount <span className="font-fa font-normal">/ مبلغ</span></th>
                  <th className="pb-1 text-end">Status <span className="font-fa font-normal">/ وضعیت</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5f6f8]">
                {paymentScheduleData.map((row) => (
                  <tr key={row.id} className="hover:bg-[#f8fafc] transition">
                    <td className="py-2 text-[11px] font-bold text-[#14233b]">{row.unit}</td>
                    <td className="py-2 text-[11px] font-semibold text-[#14233b] whitespace-nowrap">{row.customer}</td>
                    <td className="py-2 text-[11px] text-[#4e5d70] whitespace-nowrap">{row.nextDate}</td>
                    <td className="py-2 text-[11px] font-black text-[#14233b] whitespace-nowrap">{row.amount}</td>
                    <td className="py-2 text-end">
                      <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold ${row.status === 'Overdue' ? 'bg-rose-50 text-rose-600' : 'bg-[#e6f0fa] text-[#2882d8]'}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Card 4: Construction Progress | پیشرفت پروژه */}
        <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-3 shadow-sm min-h-[245px]">
          <div className="flex items-center justify-between border-b border-[#edf0f4] pb-1.5 text-xs font-bold text-[#14233b]">
            <span>Construction Progress | <span className="font-fa font-normal text-slate-500">پیشرفت پروژه</span></span>
            <Link to="/app/construction" className="text-[10px] font-bold text-[#2f83d6] hover:underline">
              View All | <span className="font-fa font-normal">مشاهده همه</span>
            </Link>
          </div>

          {/* Video Preview Card */}
          <div className="relative my-1 h-[110px] overflow-hidden rounded-xl bg-[#0b1728]">
            <img src={latestUpdate?.thumbnailUrl || brand.images.hero} alt="Construction Progress" className="h-full w-full object-cover opacity-75" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
            <div className="absolute inset-0 grid place-items-center">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-[#0b1728] shadow-md transition hover:scale-110 cursor-pointer">
                <Play className="h-4 w-4 fill-current ps-0.5" />
              </span>
            </div>
            <div className="absolute bottom-2 inset-x-2 text-white text-center">
              <p className="text-[11px] font-bold">{latestUpdate ? `${latestUpdate.title} · ${formatDate(latestUpdate.date)}` : 'No updates yet'}</p>
              <p className="font-fa text-[9px] text-[#f0d48c]">آخرین پیشرفت</p>
            </div>
          </div>

          {/* Thumbnail Carousel Strip */}
          <div className="flex items-center gap-1.5 pt-1">
            <button
              onClick={() => setConstructionOffset((prev) => Math.max(0, prev - 1))}
              disabled={constructionOffset === 0}
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white border border-[#e2e6ec] text-slate-500 disabled:opacity-30"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <div className="grid grid-cols-4 gap-1.5 flex-1">
              {sitePhotos.slice(constructionOffset, constructionOffset + 4).map((src, idx) => (
                <div key={idx} className="h-10 overflow-hidden rounded-md border border-[#e2e6ec] bg-slate-100">
                  <img src={src} alt="Site" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
            <button
              onClick={() => setConstructionOffset((prev) => Math.min(sitePhotos.length - 4, prev + 1))}
              disabled={constructionOffset >= sitePhotos.length - 4}
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white border border-[#e2e6ec] text-slate-500 disabled:opacity-30"
              aria-label="Next image"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CustomerFormModal open={customerOpen} mode="add" onClose={() => setCustomerOpen(false)} onSaved={(id) => navigate(`/app/customers/${id}`)} />
      <RecordPaymentModal open={paymentOpen} onClose={() => setPaymentOpen(false)} onPaymentSuccess={handlePaymentSuccess} />
      <ReceiptModal open={receiptOpen} onClose={() => setReceiptOpen(false)} payment={selectedPayment} />
    </div>
  )
}

function MetricCard({
  icon, iconBg, labelEn, labelFa, value, trend,
}: {
  icon: ReactNode; iconBg: string; labelEn: string; labelFa: string; value: string; trend: string
}) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-[#e2e6ec] bg-white p-2.5 shadow-sm min-h-[92px]">
      <div className="flex items-center justify-between">
        <span className={`grid h-8 w-8 place-items-center rounded-lg ${iconBg}`}>{icon}</span>
        <span className="text-[10px] font-bold text-[#28a745]">{trend}</span>
      </div>
      <div className="mt-1">
        <div className="text-[10px] text-slate-500 font-semibold leading-tight">
          <span>{labelEn}</span>
          <span className="font-fa text-[9px] block text-slate-400">{labelFa}</span>
        </div>
        <p className="font-display text-lg font-black text-[#14233b] leading-tight mt-0.5">{value}</p>
      </div>
    </div>
  )
}

function ColoredFloorPlanSvg() {
  return (
    <svg viewBox="0 0 200 180" className="h-full w-full select-none" fill="none">
      {/* Outer Building Boundary */}
      <rect x="15" y="15" width="170" height="150" rx="6" fill="#f0f3f7" stroke="#cbd5e1" strokeWidth="1.5" />
      {/* Central Corridor / Core */}
      <rect x="80" y="55" width="40" height="70" rx="3" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
      <text x="100" y="93" textAnchor="middle" fontSize="7" fill="#475569" fontWeight="bold">CORE</text>

      {/* Zone 1: Green 4-Bedroom (Top Left) */}
      <rect x="22" y="22" width="54" height="48" rx="3" fill="#a7f3d0" stroke="#34d399" strokeWidth="1" opacity="0.85" />
      <text x="49" y="48" textAnchor="middle" fontSize="7" fill="#065f46" fontWeight="bold">4-BED</text>

      {/* Zone 2: Blue 3-Bedroom (Top Right) */}
      <rect x="80" y="22" width="98" height="30" rx="3" fill="#bfdbfe" stroke="#60a5fa" strokeWidth="1" opacity="0.85" />
      <text x="129" y="39" textAnchor="middle" fontSize="7" fill="#1e40af" fontWeight="bold">3-BED</text>

      {/* Zone 3: Yellow 2-Bedroom (Right Side) */}
      <rect x="124" y="55" width="54" height="70" rx="3" fill="#fef08a" stroke="#facc15" strokeWidth="1" opacity="0.85" />
      <text x="151" y="93" textAnchor="middle" fontSize="7" fill="#854d0e" fontWeight="bold">2-BED</text>

      {/* Zone 4: Purple 1-Bedroom (Bottom Left) */}
      <rect x="22" y="74" width="54" height="51" rx="3" fill="#e9d5ff" stroke="#c084fc" strokeWidth="1" opacity="0.85" />
      <text x="49" y="102" textAnchor="middle" fontSize="7" fill="#6b21a8" fontWeight="bold">1-BED</text>

      {/* Zone 5: Coral Commercial (Bottom Strip) */}
      <rect x="22" y="129" width="100" height="30" rx="3" fill="#fecdd3" stroke="#fb7185" strokeWidth="1" opacity="0.85" />
      <text x="72" y="146" textAnchor="middle" fontSize="7" fill="#9f1239" fontWeight="bold">COMMERCIAL</text>

      {/* Zone 6: Grey Services (Bottom Right) */}
      <rect x="124" y="129" width="54" height="30" rx="3" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" opacity="0.85" />
      <text x="151" y="146" textAnchor="middle" fontSize="7" fill="#334155" fontWeight="bold">SERVICES</text>

      {/* Architectural grid markings */}
      <line x1="22" y1="72" x2="76" y2="72" stroke="#94a3b8" strokeDasharray="2 2" />
      <line x1="122" y1="55" x2="122" y2="125" stroke="#94a3b8" strokeDasharray="2 2" />
      <circle cx="100" cy="70" r="3" fill="#64748b" />
      <circle cx="100" cy="110" r="3" fill="#64748b" />
    </svg>
  )
}
