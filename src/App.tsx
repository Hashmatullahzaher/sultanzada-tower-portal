import type { ReactNode } from 'react'
import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { ToastHost } from './components/toast'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Projects } from './pages/Projects'
import { Inventory } from './pages/Inventory'
import { BlockDetail } from './pages/BlockDetail'
import { Customers } from './pages/Customers'
import { CustomerDetail } from './pages/CustomerDetail'
import { Contracts } from './pages/Contracts'
import { Finance } from './pages/Finance'
import { Reports } from './pages/Reports'
import { Construction } from './pages/Construction'
import { Documents } from './pages/Documents'
import { Assistant } from './pages/Assistant'
import { SettingsPage } from './pages/Settings'
import { PortalLayout } from './portal/PortalLayout'
import { PortalHome } from './portal/PortalHome'
import { AdminPage } from './admin/AdminPage'
import { useSession, type Mode } from './lib/backend'
import { SaveIndicator } from './admin/SaveIndicator'

function Splash() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#081426] text-white">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-[#d4af37]" />
        <p className="text-sm text-white/70">Loading…</p>
      </div>
    </div>
  )
}

// Shows the page only to the listed kinds of visitor; everyone else goes to sign-in.
function Only({ modes, children }: { modes: Mode[]; children: ReactNode }) {
  const mode = useSession((s) => s.mode)
  if (mode === 'loading') return <Splash />
  if (!modes.includes(mode)) return <Navigate to="/" replace />
  return <>{children}</>
}

export function App() {
  return (
    <MemoryRouter>
      <ToastHost />
      <SaveIndicator />
      <Routes>
        <Route path="/" element={<Login />} />

        <Route path="/admin" element={<Only modes={['admin', 'demo']}><AdminPage /></Only>} />

        <Route path="/app" element={<Only modes={['admin', 'demo']}><AppLayout /></Only>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="inventory/blocks/:blockId" element={<BlockDetail />} />
          <Route path="customers" element={<Customers />} />
          <Route path="customers/:customerId" element={<CustomerDetail />} />
          <Route path="contracts" element={<Contracts />} />
          <Route path="finance" element={<Finance />} />
          <Route path="reports" element={<Reports />} />
          <Route path="construction" element={<Construction />} />
          <Route path="documents" element={<Documents />} />
          <Route path="assistant" element={<Assistant />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        <Route path="/portal" element={<Only modes={['admin', 'customer', 'demo']}><PortalLayout /></Only>}>
          <Route index element={<PortalHome />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MemoryRouter>
  )
}
