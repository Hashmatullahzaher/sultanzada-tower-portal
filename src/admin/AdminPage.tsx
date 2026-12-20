import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Building2, Eye, Hammer, Home, Image as ImageIcon, MapPinned, Palette, Settings2, Users } from 'lucide-react'
import { useBrand } from '@/content/branding'
import { useSession } from '@/lib/backend'
import { useStore } from '@/store/useStore'
import { BrandSection, MapSection, PicturesSection } from './BrandSections'
import { ApartmentsSection, BuildingSection, ProjectPicker } from './BuildingSections'
import { CustomersSection } from './CustomersSection'
import { ConstructionSection, SetupSection } from './OtherSections'

const TABS = [
  { id: 'brand', label: 'Brand & wording', icon: Palette },
  { id: 'pictures', label: 'Pictures', icon: ImageIcon },
  { id: 'map', label: 'Address & map', icon: MapPinned },
  { id: 'building', label: 'Building & floors', icon: Building2 },
  { id: 'apartments', label: 'Apartments & plans', icon: Home },
  { id: 'customers', label: 'Customers & payments', icon: Users },
  { id: 'construction', label: 'Construction updates', icon: Hammer },
  { id: 'setup', label: 'Setup & access', icon: Settings2 },
] as const

type Tab = (typeof TABS)[number]['id']

export function AdminPage() {
  const navigate = useNavigate()
  const brand = useBrand()
  const mode = useSession((s) => s.mode)
  const settingsMissing = useSession((s) => s.settingsMissing)
  const customers = useStore((s) => s.customers)
  const portalCustomerId = useStore((s) => s.portalCustomerId)
  const replaceData = useStore((s) => s.replaceData)
  const [tab, setTab] = useState<Tab>(mode === 'admin' && settingsMissing ? 'setup' : 'brand')

  return (
    <div className="min-h-screen bg-[#f1f4f8] text-[#14233b]">
      <header className="sticky top-0 z-30 border-b border-[#e2e6ec] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-3">
          <button onClick={() => navigate('/app/dashboard')} className="btn-ghost px-2 py-1.5 text-sm"><ArrowLeft className="h-4 w-4 rtl:rotate-180" /> Management app</button>
          <img src={brand.images.logo} alt="" className="h-9 w-9 object-contain" />
          <div className="me-auto">
            <h1 className="font-display text-lg font-extrabold leading-tight">Admin · {brand.brandName}</h1>
            <p className="text-xs text-ink-400">{mode === 'demo' ? 'Demo: changes are not saved' : 'Every change is saved automatically'}</p>
          </div>
          <ProjectPicker />
          <div className="flex items-end gap-2">
            <div>
              <label htmlFor="preview-as" className="label">Preview portal as</label>
              <select id="preview-as" className="input py-1.5" value={portalCustomerId} onChange={(e) => replaceData({ portalCustomerId: e.target.value })}>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <button onClick={() => navigate('/portal')} className="btn-outline px-3 py-2 text-sm"><Eye className="h-4 w-4" /> Open</button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-5 px-4 py-5 lg:grid-cols-[230px_1fr]">
        <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto lg:sticky lg:top-[88px] lg:h-fit lg:flex-col">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-start text-sm font-semibold transition ${tab === t.id ? 'bg-[#081426] text-white' : 'text-ink-600 hover:bg-white'}`}>
              <t.icon className={`h-4 w-4 ${tab === t.id ? 'text-[#d4af37]' : 'text-ink-400'}`} />
              {t.label}
            </button>
          ))}
        </nav>

        <main className="min-w-0 pb-16">
          {mode === 'admin' && settingsMissing && tab !== 'setup' && (
            <div className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
              The database is still empty. Open <button className="font-semibold underline" onClick={() => setTab('setup')}>Setup & access</button> and save the starting content (or just start editing: the first change saves everything).
            </div>
          )}
          {tab === 'brand' && <BrandSection />}
          {tab === 'pictures' && <PicturesSection />}
          {tab === 'map' && <MapSection />}
          {tab === 'building' && <BuildingSection />}
          {tab === 'apartments' && <ApartmentsSection />}
          {tab === 'customers' && <CustomersSection />}
          {tab === 'construction' && <ConstructionSection />}
          {tab === 'setup' && <SetupSection />}
        </main>
      </div>
    </div>
  )
}
