import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, FileText, HardHat, Headphones, Home,
  LayoutDashboard, LogOut, Menu, Wallet, X,
} from 'lucide-react'
import { useBrand } from '@/content/branding'
import { signOut, useSession } from '@/lib/backend'
import { PortalNavContext, type PortalTab } from './shared'

export function PortalLayout() {
  const navigate = useNavigate()
  const brand = useBrand()
  const mode = useSession((s) => s.mode)
  const email = useSession((s) => s.email)
  const [currentTab, setCurrentTab] = useState<PortalTab>('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isStaff = mode === 'admin' || mode === 'demo'

  async function leave() {
    if (isStaff) { navigate('/app/dashboard'); return }
    await signOut()
    navigate('/', { replace: true })
  }

  async function logOut() {
    await signOut()
    navigate('/', { replace: true })
  }

  const navItems = [
    { id: 'dashboard' as const, labelEn: 'Dashboard', labelFa: 'صفحه اصلی', icon: LayoutDashboard },
    { id: 'property' as const, labelEn: 'My Property', labelFa: 'ملک من', icon: Home },
    { id: 'payments' as const, labelEn: 'Payments', labelFa: 'پرداخت ها', icon: Wallet },
    { id: 'documents' as const, labelEn: 'Documents', labelFa: 'اسناد', icon: FileText },
    { id: 'construction' as const, labelEn: 'Construction', labelFa: 'پیشرفت پروژه', icon: HardHat },
    { id: 'support' as const, labelEn: 'Support', labelFa: 'پشتیبانی', icon: Headphones },
  ]

  const year = new Date().getFullYear()

  return (
    <PortalNavContext.Provider
      value={{
        tab: currentTab,
        setTab: setCurrentTab,
        openPayModal: () => {},
        openPlanModal: () => {},
        openContractModal: () => {},
        openStatementModal: () => {},
        openSupportModal: () => {},
      }}
    >
      <div className="min-h-screen bg-[#f1f4f8] text-[#14233b] flex antialiased">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex w-[220px] shrink-0 flex-col justify-between bg-[#081426] text-white shadow-xl z-30 select-none">
          <div>
            <div className="flex flex-col items-center border-b border-white/[.08] px-4 py-5 text-center">
              <div className="grid h-14 w-14 place-items-center overflow-hidden rounded-xl bg-white p-1">
                <img src={brand.images.logo} alt="" className="h-full w-full object-contain" />
              </div>
              <h1 className="mt-2 font-display text-sm font-black tracking-[.12em] text-[#d4af37] uppercase">{brand.brandName}</h1>
              <p className="font-fa text-[11px] text-white/70">{brand.brandNameFa}</p>
              <p className="mt-0.5 text-[9px] font-semibold tracking-wider text-[#8e9bb0] uppercase">{brand.motto}</p>
            </div>

            <nav className="space-y-1 px-3 py-4">
              {navItems.map((item) => {
                const isActive = currentTab === item.id
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-start transition ${
                      isActive ? 'bg-[#a68239] text-white font-bold shadow-sm' : 'text-[#94a3b8] hover:bg-white/[.06] hover:text-white font-medium'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-[#8e9bb0]'}`} />
                    <div className="min-w-0 leading-tight">
                      <span className="block text-xs">{item.labelEn}</span>
                      <span className="block font-fa text-[9px] opacity-80">{item.labelFa}</span>
                    </div>
                  </button>
                )
              })}
            </nav>
          </div>

          <div className="relative overflow-hidden border-t border-white/[.08] p-4 text-center">
            <img src={brand.images.closeUp} alt="" className="absolute inset-0 h-full w-full object-cover opacity-15 pointer-events-none" />
            <div className="relative z-10 space-y-1">
              <p className="text-[10px] font-extrabold tracking-wider text-white uppercase">{brand.heroTitle}</p>
              <p className="font-fa text-[9px] text-[#d4af37]">{brand.mottoFa}</p>
              {mode === 'customer' && email && <p className="mt-2 truncate text-[10px] text-white/60" title={email}>{email}</p>}
              <div className="mt-3 flex flex-col items-center gap-1.5">
                {isStaff && (
                  <button onClick={() => navigate('/app/dashboard')} className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/80 hover:bg-white/20 hover:text-white transition">
                    <ArrowLeft className="h-3 w-3 rtl:rotate-180" /><span>Management app</span>
                  </button>
                )}
                <button onClick={() => void logOut()} className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/80 hover:bg-white/20 hover:text-white transition">
                  <LogOut className="h-3 w-3 rtl:rotate-180" /><span>{mode === 'demo' ? 'Leave demo' : 'Sign out'}</span>
                </button>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex-1 min-w-0 flex flex-col overflow-y-auto">
          {/* Mobile header */}
          <header className="flex lg:hidden items-center justify-between border-b border-[#e2e6ec] bg-[#081426] px-4 py-2.5 text-white">
            <div className="flex min-w-0 items-center gap-2">
              <button onClick={() => setMobileMenuOpen(true)} className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white" aria-label="Open menu">
                <Menu className="h-4 w-4" />
              </button>
              <img src={brand.images.logo} alt="" className="h-7 w-7 rounded bg-white object-contain p-0.5" />
              <span className="truncate font-display text-xs font-bold text-[#d4af37]">{brand.brandName}</span>
            </div>
            <button onClick={() => void leave()} className="flex items-center gap-1 text-[11px] text-white/80 hover:text-white">
              <LogOut className="h-3.5 w-3.5 rtl:rotate-180" />
              <span>{isStaff ? 'Exit' : 'Sign out'}</span>
            </button>
          </header>

          <main className="flex-1 p-2.5 sm:p-3.5 max-w-[1880px] w-full mx-auto">
            <Outlet />
          </main>

          <footer className="border-t border-[#e2e6ec] bg-white py-2 px-4 sm:px-6 text-[11px] text-[#556980] flex flex-wrap items-center justify-between gap-3 select-none">
            <div>© {year} {brand.brandName}. {brand.footerText}</div>
            <div className="flex items-center gap-2">
              <span>A project by <strong className="text-[#14233b]">{brand.developerName}</strong> | <span className="font-fa font-normal">{brand.developerNameFa}</span></span>
            </div>
            <div className="text-slate-400 font-medium tracking-wide">{brand.motto}</div>
          </footer>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
            <div className="fixed inset-y-0 start-0 w-64 bg-[#081426] p-4 text-white flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                  <div className="flex min-w-0 items-center gap-2">
                    <img src={brand.images.logo} alt="" className="h-8 w-8 rounded bg-white object-contain p-0.5" />
                    <span className="truncate font-bold text-sm text-[#d4af37]">{brand.brandName}</span>
                  </div>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-slate-400 hover:text-white" aria-label="Close menu">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const isActive = currentTab === item.id
                    const Icon = item.icon
                    return (
                      <button
                        key={item.id}
                        onClick={() => { setCurrentTab(item.id); setMobileMenuOpen(false) }}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-start transition ${isActive ? 'bg-[#a68239] text-white font-bold' : 'text-[#94a3b8] hover:bg-white/10 hover:text-white'}`}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="text-xs">{item.labelEn} · {item.labelFa}</span>
                      </button>
                    )
                  })}
                </nav>
              </div>
              <div className="space-y-2">
                {isStaff && (
                  <button onClick={() => { setMobileMenuOpen(false); navigate('/app/dashboard') }} className="flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 py-2 text-xs text-white">
                    <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" /><span>Management app</span>
                  </button>
                )}
                <button onClick={() => { setMobileMenuOpen(false); void logOut() }} className="flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 py-2 text-xs text-white">
                  <LogOut className="h-3.5 w-3.5" /><span>{mode === 'demo' ? 'Leave demo' : 'Sign out'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalNavContext.Provider>
  )
}
