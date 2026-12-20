import { NavLink } from 'react-router-dom'
import {
  BarChart3, Building2, FileSignature, FileText, Grid3x3,
  HardHat, LayoutDashboard, Settings, Users, WalletCards, X,
} from 'lucide-react'
import { useBrand } from '@/content/branding'
import { useSession } from '@/lib/backend'

const navItems = [
  { to: '/app/dashboard', icon: LayoutDashboard, en: 'Dashboard', fa: 'داشبورد' },
  { to: '/app/projects', icon: Building2, en: 'Projects', fa: 'پروژه‌ها' },
  { to: '/app/inventory', icon: Grid3x3, en: 'Units', fa: 'واحد ها' },
  { to: '/app/customers', icon: Users, en: 'Customers', fa: 'مشتریان' },
  { to: '/app/contracts', icon: FileSignature, en: 'Contracts', fa: 'قراردادها' },
  { to: '/app/finance', icon: WalletCards, en: 'Payments', fa: 'پرداخت‌ها' },
  { to: '/app/reports', icon: BarChart3, en: 'Reports', fa: 'گزارش‌ها' },
  { to: '/app/construction', icon: HardHat, en: 'Construction', fa: 'پیشرفت پروژه' },
  { to: '/app/documents', icon: FileText, en: 'Documents', fa: 'اسناد' },
  { to: '/app/settings', icon: Settings, en: 'Settings', fa: 'تنظیمات' },
]

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const brand = useBrand()
  const mode = useSession((s) => s.mode)
  return (
    <aside className="staff-sidebar flex h-full w-[240px] flex-col overflow-hidden bg-[#0a1424] text-white shadow-[12px_0_40px_rgba(8,20,36,.12)]">
      {/* Top Logo Header */}
      <div className="flex min-h-[76px] items-center justify-between border-b border-white/[.08] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-0.5 shadow-md">
            <img src={brand.images.logo} alt="" className="h-full w-full object-contain" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-[14px] font-black tracking-wide text-white uppercase">{brand.brandName}</div>
            <div className="text-[9px] font-medium text-slate-400">Property Management System</div>
          </div>
        </div>
        {onNavigate && (
          <button type="button" onClick={onNavigate} className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-1" aria-label="Staff navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group relative flex min-h-[46px] items-center gap-3 overflow-hidden rounded-xl px-3.5 py-1.5 text-start transition-all ${
                isActive
                  ? 'bg-[#a68239] text-white shadow-sm font-semibold'
                  : 'text-slate-300 hover:bg-white/[.06] hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`relative h-[18px] w-[18px] shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} strokeWidth={1.8} />
                <span className="relative min-w-0 leading-tight">
                  <span className="block text-[12px] font-bold tracking-[.01em]">{item.en}</span>
                  <span lang="fa" dir="rtl" className={`block text-[10px] ${isActive ? 'text-white/80' : 'text-slate-400 group-hover:text-slate-300'}`}>{item.fa}</span>
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Promotion Card */}
      <div className="p-3 pt-1">
        <NavLink
          to="/app/projects"
          onClick={onNavigate}
          className="group relative block min-h-[110px] overflow-hidden rounded-xl border border-[#d4b36d]/30 bg-[#122238] shadow-soft"
        >
          <img src={brand.images.hero} alt={brand.brandName} className="absolute inset-0 h-full w-full object-cover opacity-35 transition duration-500 group-hover:scale-105" />
          <span className="absolute inset-0 bg-gradient-to-t from-[#081525] via-[#081525]/60 to-transparent" />
          <span className="absolute inset-x-3 bottom-2.5">
            <span className="block text-[11px] font-bold text-[#f0d28e]">{brand.motto}</span>
            <span lang="fa" dir="rtl" className="mt-0.5 block text-[10px] text-white/90">{brand.mottoFa}</span>
            <span className="mt-1.5 block h-0.5 w-6 rounded-full bg-[#e5c16f]" />
          </span>
        </NavLink>
        <NavLink to="/admin" onClick={onNavigate} className="mt-2 flex items-center justify-center gap-1.5 rounded-lg bg-[#a68239] px-2.5 py-2 text-[11px] font-bold text-white transition hover:bg-[#b8933f]">
          <Settings className="h-3.5 w-3.5" /> <span>Admin — edit site</span>{mode === 'demo' && <span className="font-normal text-white/70">(demo)</span>}
        </NavLink>
        <NavLink to="/portal" onClick={onNavigate} className="mt-2 flex items-center justify-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:border-[#d4b36d]/40 hover:bg-white/[.05] hover:text-white">
          <span>Customer Portal</span> <span className="text-slate-500">|</span> <span className="font-fa">پورتال مشتری</span>
        </NavLink>
      </div>
    </aside>
  )
}
