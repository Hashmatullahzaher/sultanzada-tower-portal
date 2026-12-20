import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  FileSignature, Grid3x3,
  LogOut, Menu, Search, Users, X,
} from 'lucide-react'
import { signOut, useSession } from '@/lib/backend'
import { useStore } from '@/store/useStore'
import { useI18n } from '@/i18n/I18nProvider'

type SearchResult = {
  id: string
  kind: 'unit' | 'customer' | 'contract'
  title: string
  meta: string
  to: string
}

function GlobalSearch() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const units = useStore((s) => s.units)
  const blocks = useStore((s) => s.blocks)
  const customers = useStore((s) => s.customers)
  const contracts = useStore((s) => s.contracts)

  useEffect(() => setQuery(''), [location.pathname])

  const results = useMemo<SearchResult[]>(() => {
    const needle = query.trim().toLocaleLowerCase()
    if (!needle) return []

    const customerById = new Map(customers.map((customer) => [customer.id, customer]))
    const unitById = new Map(units.map((unit) => [unit.id, unit]))
    const blockById = new Map(blocks.map((block) => [block.id, block]))
    const matches = (value: string | undefined) => value?.toLocaleLowerCase().includes(needle)

    const unitResults = units
      .filter((unit) => matches(unit.code) || matches(unit.typeLabel) || matches(unit.planLabel))
      .map((unit): SearchResult => ({
        id: unit.id,
        kind: 'unit',
        title: `Unit ${unit.code}`,
        meta: `${blockById.get(unit.blockId)?.name ?? 'Building'} · ${unit.typeLabel}`,
        to: `/app/inventory/blocks/${unit.blockId}?unit=${unit.id}`,
      }))

    const customerResults = customers
      .filter((customer) => matches(customer.name) || matches(customer.code) || matches(customer.phone) || matches(customer.email))
      .map((customer): SearchResult => ({
        id: customer.id,
        kind: 'customer',
        title: customer.name,
        meta: customer.code ? `Customer · ${customer.code}` : 'Customer',
        to: `/app/customers/${customer.id}`,
      }))

    const contractResults = contracts
      .filter((contract) => {
        const customer = customerById.get(contract.customerId)
        const unit = unitById.get(contract.unitId)
        return matches(contract.id) || matches(customer?.name) || matches(unit?.code)
      })
      .map((contract): SearchResult => {
        const customer = customerById.get(contract.customerId)
        const unit = unitById.get(contract.unitId)
        return {
          id: contract.id,
          kind: 'contract',
          title: customer?.name ?? 'Contract',
          meta: `Contract · Unit ${unit?.code ?? '—'}`,
          to: `/app/customers/${contract.customerId}?contract=${contract.id}`,
        }
      })

    return [...customerResults, ...unitResults, ...contractResults].slice(0, 8)
  }, [blocks, contracts, customers, query, units])

  const openResult = (result: SearchResult) => {
    setQuery('')
    navigate(result.to)
  }

  const icons = { unit: Grid3x3, customer: Users, contract: FileSignature }

  return (
    <div className="relative min-w-0 flex-1">
      <div className="relative z-30 flex h-10 items-center rounded-lg border border-[#dfe4eb] bg-[#f1f4f8] transition-within focus-within:border-[#c7a35d] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#d7b872]/15">
        <Search className="ms-3 h-4 w-4 shrink-0 text-[#38506f]" strokeWidth={2} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && results[0]) openResult(results[0])
            if (event.key === 'Escape') setQuery('')
          }}
          aria-label="Search units, customers and contracts"
          placeholder="Search units, customers, contracts... | جستجو در واحدها، مشتریان، قراردادها..."
          className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-xs text-[#14233b] outline-none placeholder:text-slate-400"
        />
        {query && (
          <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="me-2 rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-[#14233b]">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {query.trim() && (
          <>
            <button type="button" className="fixed inset-0 z-20 cursor-default" aria-label="Close search" onClick={() => setQuery('')} />
            <motion.div
              initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
              className="absolute inset-x-0 z-30 mt-2 overflow-hidden rounded-xl border border-[#e2e6ec] bg-white p-1.5 shadow-float"
            >
              {results.length ? results.map((result) => {
                const Icon = icons[result.kind]
                return (
                  <button key={`${result.kind}-${result.id}`} type="button" onClick={() => openResult(result)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start hover:bg-[#f7f5ef]">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#edf2f8] text-[#244566]"><Icon className="h-4 w-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-bold text-[#14233b]">{result.title}</span>
                      <span className="mt-0.5 block truncate text-[10px] text-slate-500">{result.meta}</span>
                    </span>
                  </button>
                )
              }) : (
                <div className="px-4 py-6 text-center text-xs text-slate-500">No matching units, customers, or contracts</div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { lang, toggleLang } = useI18n()
  const navigate = useNavigate()
  const mode = useSession((s) => s.mode)
  const email = useSession((s) => s.email)
  const who = mode === 'demo' ? 'Demo visitor' : email ?? 'Admin'

  return (
    <header className="staff-topbar relative z-40 flex min-h-[56px] items-center gap-2.5 border-b border-[#e4e7ec] bg-white px-3 sm:px-4">
      <button type="button" onClick={onMenu} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[#29415f] transition hover:bg-[#f0f3f7] lg:hidden" aria-label="Menu">
        <Menu className="h-5 w-5" />
      </button>

      <div className="hidden text-[#29415f] lg:block"><Menu className="h-5 w-5 cursor-pointer" /></div>
      <div className="min-w-0 w-full max-w-[580px]"><GlobalSearch /></div>

      <div className="ms-auto flex items-center gap-2 sm:gap-3">
        {/* Language Toggle: EN | دری */}
        <button
          type="button"
          onClick={toggleLang}
          className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e2e6ec] px-2.5 text-xs font-bold text-[#29415f] transition hover:bg-[#f0f3f7]"
          aria-label="Toggle language"
        >
          <span className="text-slate-400">🌐</span>
          <span className={lang === 'en' ? 'text-[#b1802e]' : ''}>EN</span>
          <span className="text-slate-300">|</span>
          <span lang="fa" className={lang === 'fa' ? 'text-[#b1802e]' : ''}>دری</span>
        </button>

        <div className="ms-1 flex items-center gap-2.5 border-s border-[#e2e6ec] ps-3">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#2f83d6] to-[#17314f] text-xs font-bold uppercase text-white shadow-soft ring-1 ring-[#2f83d6]/30">
            {who.slice(0, 1)}
          </div>
          <div className="hidden max-w-44 leading-tight xl:block text-start">
            <p className="truncate text-xs font-bold text-[#14233b]">{who}</p>
            <p className="text-[10px] text-slate-400 font-medium">{mode === 'demo' ? 'Sample data' : 'Administrator'}</p>
          </div>
          <button type="button" onClick={async () => { await signOut(); navigate('/') }}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e2e6ec] px-2.5 text-xs font-bold text-[#29415f] transition hover:bg-[#f0f3f7]">
            <LogOut className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{mode === 'demo' ? 'Leave demo' : 'Sign out'}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
