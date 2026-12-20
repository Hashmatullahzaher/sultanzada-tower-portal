import { create } from 'zustand'
import type { Block, ConstructionUpdate, Contract, Customer, DemoState, Floor, Installment, Payment, PaymentMethod, Project, Unit } from '@/data/types'
import { buildSeed, SCHEMA_VERSION } from '@/data/seed'
import { contractSummary } from '@/lib/selectors'
import { todayStr } from '@/lib/clock'

// Data is no longer cached in the browser: in live mode it comes from Supabase
// (and admin changes are saved back by src/lib/backend.ts); in demo mode it is
// the built-in sample data and resets on every visit.
function load(): DemoState {
  return buildSeed()
}

// Kept so the actions below stay unchanged; saving happens in the backend sync.
function persist(_state: DemoState) {
  /* no browser storage */
}

export { SCHEMA_VERSION }

const rid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

export interface RecordPaymentParams {
  contractId: string
  customerId: string
  amount: number
  date: string
  method: PaymentMethod
  reference?: string
  notes?: string
}

interface StoreActions {
  setActiveProject: (id: string) => void
  addProject: (p: Omit<Project, 'id' | 'orgId'>) => string
  updateProject: (id: string, patch: Partial<Project>) => void
  addBlock: (b: Omit<Block, 'id' | 'projectId'>) => string
  updateBlock: (id: string, patch: Partial<Block>) => void
  addFloor: (blockId: string, f: Omit<Floor, 'id' | 'projectId' | 'blockId'>) => string
  updateFloor: (id: string, patch: Partial<Floor>) => void
  addUnit: (u: Omit<Unit, 'id'>) => string
  updateUnit: (id: string, patch: Partial<Unit>) => void
  addCustomer: (c: Omit<Customer, 'id'>) => string
  updateCustomer: (id: string, patch: Partial<Customer>) => void
  setCustomerPhoto: (id: string, dataUrl: string | undefined) => void
  recordDemoPayment: (contractId: string, installmentNo: number) => void
  recordPayment: (params: RecordPaymentParams) => { payment: Payment; receiptId: string }
  resetDemo: () => void
  replaceData: (patch: Partial<DemoState>) => void
  deleteCustomer: (id: string) => void
  deleteUnit: (id: string) => void
  deleteFloor: (id: string) => void
  upsertContract: (contract: Contract) => void
  deletePayment: (id: string) => void
  addConstructionUpdate: (u: Omit<ConstructionUpdate, 'id'>) => string
  updateConstructionUpdate: (id: string, patch: Partial<ConstructionUpdate>) => void
  deleteConstructionUpdate: (id: string) => void
}

export type Store = DemoState & StoreActions

export const useStore = create<Store>((set, get) => ({
  ...load(),

  setActiveProject: (id) => set(() => {
    const next = { ...get(), activeProjectId: id }
    persist(next)
    return { activeProjectId: id }
  }),

  addProject: (p) => {
    const id = rid('prj-user')
    const project: Project = { ...p, id, orgId: get().org.id, createdByUser: true }
    const projects = [...get().projects, project]
    persist({ ...get(), projects, activeProjectId: id })
    set({ projects, activeProjectId: id })
    return id
  },

  updateProject: (id, patch) => {
    const projects = get().projects.map((p) => (p.id === id ? { ...p, ...patch } : p))
    persist({ ...get(), projects }); set({ projects })
  },

  addBlock: (b) => {
    const projectId = get().activeProjectId
    const id = rid(`${projectId}-blk`)
    const block: Block = { ...b, id, projectId, createdByUser: true }
    const blocks = [...get().blocks, block]
    persist({ ...get(), blocks }); set({ blocks })
    return id
  },

  updateBlock: (id, patch) => {
    const blocks = get().blocks.map((bl) => (bl.id === id ? { ...bl, ...patch } : bl))
    persist({ ...get(), blocks }); set({ blocks })
  },

  addFloor: (blockId, f) => {
    const block = get().blocks.find((b) => b.id === blockId)
    const projectId = block?.projectId ?? get().activeProjectId
    const id = rid(`${blockId}-floor`)
    const floor: Floor = { ...f, id, blockId, projectId, createdByUser: true }
    const floors = [...get().floors, floor]
    persist({ ...get(), floors }); set({ floors })
    return id
  },

  updateFloor: (id, patch) => {
    const floors = get().floors.map((fl) => (fl.id === id ? { ...fl, ...patch } : fl))
    persist({ ...get(), floors }); set({ floors })
  },

  addUnit: (u) => {
    const id = rid('unit-user')
    const unit: Unit = { ...u, id, createdByUser: true }
    const units = [...get().units, unit]
    persist({ ...get(), units }); set({ units })
    return id
  },

  updateUnit: (id, patch) => {
    const units = get().units.map((un) => (un.id === id ? { ...un, ...patch } : un))
    persist({ ...get(), units }); set({ units })
  },

  addCustomer: (c) => {
    const id = rid('cust-user')
    const customer: Customer = { ...c, id, createdByUser: true }
    const customers = [...get().customers, customer]
    persist({ ...get(), customers }); set({ customers })
    return id
  },

  updateCustomer: (id, patch) => {
    const customers = get().customers.map((cu) => (cu.id === id ? { ...cu, ...patch } : cu))
    persist({ ...get(), customers }); set({ customers })
  },

  setCustomerPhoto: (id, dataUrl) => {
    const customers = get().customers.map((cu) => (cu.id === id ? { ...cu, photo: dataUrl } : cu))
    persist({ ...get(), customers }); set({ customers })
  },

  recordDemoPayment: (contractId, installmentNo) => {
    const contracts = get().contracts.map((c) => {
      if (c.id !== contractId) return c
      const installments = c.installments.map((inst) => {
        if (inst.no !== installmentNo) return inst
        return {
          ...inst, paid: inst.amount, status: 'paid' as const,
          paidDate: todayStr(), receiptId: `RCPT-DEMO-${Date.now().toString().slice(-4)}`,
        }
      })
      return { ...c, installments }
    })
    persist({ ...get(), contracts }); set({ contracts })
  },

  recordPayment: ({ contractId, customerId, amount, date, method, reference, notes }) => {
    const current = get()
    const contract = current.contracts.find((c) => c.id === contractId)
    if (!contract) throw new Error('Contract not found')

    const summaryBefore = contractSummary(contract)
    const previousBalance = summaryBefore.remaining
    const newBalance = Math.max(0, previousBalance - amount)

    const dateStamp = date.replace(/-/g, '')
    const randSeq = Math.floor(1000 + Math.random() * 9000)
    const receiptId = `RCP-DEMO-${dateStamp}-${randSeq}`

    let remainingToAllocate = amount
    let primaryInstallmentNo = 1

    const updatedInstallments = contract.installments.map((inst) => {
      const unpaidInInst = inst.amount - inst.paid
      if (unpaidInInst > 0 && remainingToAllocate > 0) {
        if (!primaryInstallmentNo || primaryInstallmentNo === 1) {
          primaryInstallmentNo = inst.no
        }
        const alloc = Math.min(unpaidInInst, remainingToAllocate)
        const newPaid = inst.paid + alloc
        remainingToAllocate -= alloc
        const isFullyPaid = newPaid >= inst.amount
        return {
          ...inst,
          paid: newPaid,
          status: (isFullyPaid ? 'paid' : 'partial') as Installment['status'],
          paidDate: isFullyPaid ? date : inst.paidDate,
          receiptId: isFullyPaid ? receiptId : inst.receiptId,
        }
      }
      return inst
    })

    const updatedContract: Contract = { ...contract, installments: updatedInstallments }

    const newPayment: Payment = {
      id: `pay-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      contractId, customerId, date, amount, method, receiptId,
      installmentNo: primaryInstallmentNo,
      reference: reference?.trim() || undefined,
      notes: notes?.trim() || undefined,
      previousBalance, newBalance,
    }

    const contracts = current.contracts.map((c) => (c.id === contractId ? updatedContract : c))
    const payments = [newPayment, ...current.payments]

    persist({ ...current, contracts, payments })
    set({ contracts, payments })

    return { payment: newPayment, receiptId }
  },

  resetDemo: () => {
    set({ ...buildSeed() })
  },

  replaceData: (patch) => set({ ...patch }),

  deleteCustomer: (id) => {
    const s = get()
    set({
      customers: s.customers.filter((c) => c.id !== id),
      contracts: s.contracts.filter((c) => c.customerId !== id),
      payments: s.payments.filter((p) => p.customerId !== id),
      units: s.units.map((u) => (u.customerId === id ? { ...u, customerId: undefined, status: 'available' as const } : u)),
    })
  },

  deleteUnit: (id) => set({ units: get().units.filter((u) => u.id !== id) }),

  deleteFloor: (id) => set({ floors: get().floors.filter((f) => f.id !== id), units: get().units.filter((u) => u.floorId !== id) }),

  upsertContract: (contract) => {
    const exists = get().contracts.some((c) => c.id === contract.id)
    const contracts = exists ? get().contracts.map((c) => (c.id === contract.id ? contract : c)) : [...get().contracts, contract]
    const units = get().units.map((u) => {
      if (u.id === contract.unitId) return { ...u, customerId: contract.customerId, status: u.status === 'available' || u.status === 'reserved' ? ('under_contract' as const) : u.status }
      if (u.customerId === contract.customerId && u.id !== contract.unitId && !contracts.some((c) => c.unitId === u.id)) return { ...u, customerId: undefined, status: 'available' as const }
      return u
    })
    set({ contracts, units })
  },

  deletePayment: (id) => set({ payments: get().payments.filter((p) => p.id !== id) }),

  addConstructionUpdate: (u) => {
    const id = rid('cu')
    set({ constructionUpdates: [...get().constructionUpdates, { ...u, id }] })
    return id
  },

  updateConstructionUpdate: (id, patch) => set({ constructionUpdates: get().constructionUpdates.map((u) => (u.id === id ? { ...u, ...patch } : u)) }),

  deleteConstructionUpdate: (id) => set({ constructionUpdates: get().constructionUpdates.filter((u) => u.id !== id) }),
}))
