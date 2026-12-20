import { create } from 'zustand'
import type { Session } from '@supabase/supabase-js'
import { supabase, MEDIA_BUCKET } from './supabase'
import { useStore } from '@/store/useStore'
import { buildSeed } from '@/data/seed'
import { DEFAULT_BRANDING, useBrandStore, withDefaults, type Branding } from '@/content/branding'
import type { Contract, Customer, DemoState, Payment } from '@/data/types'
import { fileToScaledDataUrl } from './image'
import { setLiveClock, withCurrentStatuses } from './clock'

// ── Who is using the site ─────────────────────────────────────────────────────
// loading   – checking the saved sign-in and loading data
// signedOut – nobody signed in: only the sign-in page is shown
// admin     – a row in public.admins: staff app + admin panel, every change is saved
// customer  – signed in, sees only the customer record(s) whose email matches
// demo      – "Try the demo": built-in sample data, nothing is saved
export type Mode = 'loading' | 'signedOut' | 'admin' | 'customer' | 'demo'
export type SaveState = 'idle' | 'saving' | 'saved' | 'error'

interface SessionStore {
  mode: Mode
  email: string | null
  saveState: SaveState
  saveError: string | null
  lastSavedAt: string | null
  settingsMissing: boolean // live database has no content yet (first run)
  noCustomerRecord: boolean // signed-in customer with no record linked to the email
  recovery: boolean // arrived from a password-reset link
  set: (patch: Partial<Omit<SessionStore, 'set'>>) => void
}

export const useSession = create<SessionStore>((set) => ({
  mode: 'loading',
  email: null,
  saveState: 'idle',
  saveError: null,
  lastSavedAt: null,
  settingsMissing: false,
  noCustomerRecord: false,
  recovery: false,
  set: (patch) => set(patch),
}))

// ── Shapes stored in Supabase ─────────────────────────────────────────────────
// app_settings.key = 'branding' → Branding
// app_settings.key = 'catalog'  → everything public about the project
// customer_records              → one row per customer: profile, contracts, payments
type Catalog = Pick<DemoState, 'org' | 'projects' | 'blocks' | 'floors' | 'units' | 'progress' | 'constructionUpdates' | 'roles' | 'activeProjectId'>

interface CustomerData {
  customer: Customer
  contracts: Contract[]
  payments: Payment[]
}

interface CustomerRow {
  customer_id: string
  email: string | null
  data: CustomerData
}

function catalogOf(s: DemoState): Catalog {
  return { org: s.org, projects: s.projects, blocks: s.blocks, floors: s.floors, units: s.units, progress: s.progress, constructionUpdates: s.constructionUpdates, roles: s.roles, activeProjectId: s.activeProjectId }
}

function customerRowsOf(s: DemoState): CustomerRow[] {
  return s.customers.map((customer) => ({
    customer_id: customer.id,
    email: customer.email?.trim().toLowerCase() || null,
    data: {
      customer,
      contracts: s.contracts.filter((c) => c.customerId === customer.id),
      payments: s.payments.filter((p) => p.customerId === customer.id),
    },
  }))
}

function currentState(): DemoState {
  const s = useStore.getState()
  return {
    version: s.version, org: s.org, projects: s.projects, blocks: s.blocks, floors: s.floors, units: s.units,
    customers: s.customers, contracts: s.contracts, payments: s.payments, progress: s.progress,
    constructionUpdates: s.constructionUpdates, roles: s.roles, activeProjectId: s.activeProjectId, portalCustomerId: s.portalCustomerId,
  }
}

// What was last loaded from / saved to the database, to save only what changed.
let savedCatalog = ''
let savedBranding = ''
const savedCustomers = new Map<string, string>()
let syncing = false // true while loading, so loading does not trigger a save

function applyRows(rows: CustomerRow[]) {
  const customers = rows.map((r) => r.data.customer)
  const contracts = rows.flatMap((r) => r.data.contracts ?? []).map((c) => withCurrentStatuses(c))
  const payments = rows.flatMap((r) => r.data.payments ?? [])
  return { customers, contracts, payments }
}

async function loadPublic(): Promise<{ catalog: Catalog | null; branding: Branding | null }> {
  if (!supabase) return { catalog: null, branding: null }
  const { data, error } = await supabase.from('app_settings').select('key, value').in('key', ['branding', 'catalog'])
  if (error) throw error
  const byKey = Object.fromEntries((data ?? []).map((r: { key: string; value: unknown }) => [r.key, r.value]))
  return { catalog: (byKey.catalog as Catalog) ?? null, branding: byKey.branding ? withDefaults(byKey.branding as Partial<Branding>) : null }
}

async function enterMode(session: Session | null) {
  if (!supabase) {
    useSession.getState().set({ mode: useSession.getState().mode === 'demo' ? 'demo' : 'signedOut' })
    return
  }
  syncing = true
  setLiveClock(useSession.getState().mode !== 'demo' || !!session)
  try {
    const seed = buildSeed()
    const { catalog, branding } = await loadPublic()
    useBrandStore.getState().setBranding(branding ?? DEFAULT_BRANDING)
    savedBranding = branding ? JSON.stringify(branding) : ''
    const base: Partial<DemoState> = catalog ? { ...catalog } : catalogOf(seed)
    savedCatalog = catalog ? JSON.stringify(catalog) : ''
    savedCustomers.clear()

    if (!session) {
      useStore.getState().replaceData({ ...base, customers: [], contracts: [], payments: [] })
      useSession.getState().set({ mode: useSession.getState().mode === 'demo' ? 'demo' : 'signedOut', email: null, settingsMissing: !catalog })
      return
    }

    const email = session.user.email ?? null
    const { data: isAdmin, error: adminErr } = await supabase.rpc('is_admin')
    if (adminErr) throw adminErr

    const { data: rows, error } = await supabase.from('customer_records').select('customer_id, email, data').order('customer_id')
    if (error) throw error
    const list = (rows ?? []) as CustomerRow[]
    list.forEach((r) => savedCustomers.set(r.customer_id, JSON.stringify(r)))
    const people = applyRows(list)

    if (isAdmin) {
      const firstRun = !catalog && list.length === 0
      useStore.getState().replaceData({
        ...base,
        ...(firstRun ? { customers: seed.customers, contracts: seed.contracts, payments: seed.payments } : people),
        portalCustomerId: (firstRun ? seed.customers : people.customers)[0]?.id ?? '',
      })
      useSession.getState().set({ mode: 'admin', email, settingsMissing: !catalog, noCustomerRecord: false })
    } else {
      useStore.getState().replaceData({ ...base, ...people, portalCustomerId: people.customers[0]?.id ?? '' })
      useSession.getState().set({ mode: 'customer', email, settingsMissing: !catalog, noCustomerRecord: people.customers.length === 0 })
    }
  } catch (err) {
    console.error(err)
    useSession.getState().set({ mode: 'signedOut', saveState: 'error', saveError: describe(err) })
  } finally {
    syncing = false
  }
}

function describe(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err) return String((err as { message: unknown }).message)
  return String(err)
}

// ── Start-up ──────────────────────────────────────────────────────────────────
let started = false
export function startBackend() {
  if (started) return
  started = true
  if (!supabase) {
    useSession.getState().set({ mode: 'signedOut' })
    return
  }
  supabase.auth.getSession().then(({ data }) => enterMode(data.session))
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') useSession.getState().set({ recovery: true })
    if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
      // Run outside the auth callback (supabase-js recommends not awaiting inside it).
      setTimeout(() => enterMode(session), 0)
    }
  })
  useStore.subscribe(() => scheduleSave())
  useBrandStore.subscribe(() => scheduleSave())
}

// ── Sign-in actions ───────────────────────────────────────────────────────────
function siteUrl() {
  return window.location.origin + window.location.pathname
}

export async function signIn(email: string, password: string) {
  if (!supabase) throw new Error('The database is not connected yet.')
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
  if (error) throw error
}

export async function signUp(email: string, password: string) {
  if (!supabase) throw new Error('The database is not connected yet.')
  const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: siteUrl() } })
  if (error) throw error
  return { needsConfirmation: !data.session }
}

export async function sendPasswordReset(email: string) {
  if (!supabase) throw new Error('The database is not connected yet.')
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: siteUrl() })
  if (error) throw error
}

export async function setNewPassword(password: string) {
  if (!supabase) throw new Error('The database is not connected yet.')
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw error
  useSession.getState().set({ recovery: false })
}

export async function signOut() {
  if (useSession.getState().mode === 'demo') {
    useSession.getState().set({ mode: 'signedOut' })
    if (supabase) await enterMode(null)
    else useStore.getState().resetDemo()
    return
  }
  await flushSave()
  if (supabase) await supabase.auth.signOut()
  useSession.getState().set({ mode: 'signedOut', email: null })
}

export function enterDemo() {
  setLiveClock(false)
  syncing = true
  useStore.getState().replaceData({ ...buildSeed() })
  syncing = false
  useSession.getState().set({ mode: 'demo' })
}

// ── Saving (admin only) ───────────────────────────────────────────────────────
let timer: ReturnType<typeof setTimeout> | null = null
let inFlight: Promise<void> | null = null

function scheduleSave() {
  if (syncing || useSession.getState().mode !== 'admin') return
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => { timer = null; void runSave() }, 900)
}

export async function flushSave() {
  if (timer) { clearTimeout(timer); timer = null; await runSave() }
  if (inFlight) await inFlight
}

async function runSave() {
  if (!supabase || useSession.getState().mode !== 'admin') return
  if (inFlight) { await inFlight; return runSave() }
  inFlight = (async () => {
    const state = currentState()
    const catalog = JSON.stringify(catalogOf(state))
    const branding = JSON.stringify(useBrandStore.getState().branding)
    const rows = customerRowsOf(state)
    const changedRows = rows.filter((r) => savedCustomers.get(r.customer_id) !== JSON.stringify(r))
    const removed = [...savedCustomers.keys()].filter((id) => !rows.some((r) => r.customer_id === id))
    if (catalog === savedCatalog && branding === savedBranding && changedRows.length === 0 && removed.length === 0) return

    useSession.getState().set({ saveState: 'saving', saveError: null })
    try {
      const settings: { key: string; value: unknown }[] = []
      if (catalog !== savedCatalog) settings.push({ key: 'catalog', value: JSON.parse(catalog) })
      if (branding !== savedBranding) settings.push({ key: 'branding', value: JSON.parse(branding) })
      if (settings.length) {
        const { error } = await supabase!.from('app_settings').upsert(settings.map((x) => ({ ...x, updated_at: new Date().toISOString() })))
        if (error) throw error
      }
      if (changedRows.length) {
        const { error } = await supabase!.from('customer_records').upsert(changedRows.map((r) => ({ ...r, updated_at: new Date().toISOString() })))
        if (error) throw error
      }
      if (removed.length) {
        const { error } = await supabase!.from('customer_records').delete().in('customer_id', removed)
        if (error) throw error
      }
      savedCatalog = catalog
      savedBranding = branding
      changedRows.forEach((r) => savedCustomers.set(r.customer_id, JSON.stringify(r)))
      removed.forEach((id) => savedCustomers.delete(id))
      useSession.getState().set({ saveState: 'saved', lastSavedAt: new Date().toISOString(), settingsMissing: false })
    } catch (err) {
      console.error(err)
      useSession.getState().set({ saveState: 'error', saveError: describe(err) })
    }
  })()
  try { await inFlight } finally { inFlight = null }
}

export function retrySave() {
  void runSave()
}

// Saves the built-in starting content (Sultanzada brand + sample building and
// customers) as the live content. Used once, on a fresh database.
export function adoptStartingContent() {
  savedCatalog = ''
  savedBranding = ''
  void runSave()
}

// ── Picture uploads ───────────────────────────────────────────────────────────
// Admin uploads go to the public "media" storage bucket. In demo mode (or with
// no database) the picture is kept in the page only.
export async function uploadImage(file: File, folder: string): Promise<string> {
  const mode = useSession.getState().mode
  if (!supabase || mode !== 'admin') return fileToScaledDataUrl(file, 1600, 0.86)
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
  const path = `${folder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext || 'jpg'}`
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type || undefined })
  if (error) throw error
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl
}
