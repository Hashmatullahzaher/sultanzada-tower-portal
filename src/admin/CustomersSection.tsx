import { useMemo, useState } from 'react'
import { Plus, Receipt, Search, Trash2, UserRound } from 'lucide-react'
import { useStore } from '@/store/useStore'
import type { Contract, Customer, Installment, Payment, PaymentMethod } from '@/data/types'
import { contractSummary } from '@/lib/selectors'
import { formatDate, formatMoney } from '@/lib/format'
import { statusFor, todayStr } from '@/lib/clock'
import { useSession } from '@/lib/backend'
import { Grid, ImageField, NumberField, Section, SelectField, TextField, confirmDelete } from './fields'

const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'bank_transfer', label: 'Bank transfer' }, { value: 'cash', label: 'Cash' }, { value: 'card_pos', label: 'Card' },
  { value: 'cheque', label: 'Cheque' }, { value: 'other', label: 'Other' },
]

function addMonths(iso: string, n: number) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCMonth(d.getUTCMonth() + n)
  return d.toISOString().slice(0, 10)
}

// Spread what has been paid (excluding the down payment) over the installments in order.
function allocate(installments: Installment[], paidTotal: number, receiptFor: (no: number) => string | undefined): Installment[] {
  let left = paidTotal
  const now = todayStr()
  return installments.map((i) => {
    const paid = Math.min(i.amount, Math.max(0, left))
    left -= paid
    const next = { ...i, paid, paidDate: paid >= i.amount ? i.paidDate ?? i.dueDate : undefined, receiptId: paid >= i.amount ? receiptFor(i.no) ?? i.receiptId : undefined }
    return { ...next, status: statusFor(next, now) }
  })
}

function installmentPaymentsTotal(payments: Payment[], contractId: string) {
  return payments.filter((p) => p.contractId === contractId && p.installmentNo !== 0).reduce((s, p) => s + p.amount, 0)
}

export function CustomersSection() {
  const customers = useStore((s) => s.customers)
  const activeProjectId = useStore((s) => s.activeProjectId)
  const addCustomer = useStore((s) => s.addCustomer)
  const [selected, setSelected] = useState<string | null>(customers[0]?.id ?? null)
  const [q, setQ] = useState('')
  const list = customers.filter((c) => !q.trim() || `${c.name} ${c.code ?? ''} ${c.email}`.toLowerCase().includes(q.trim().toLowerCase()))
  const customer = customers.find((c) => c.id === selected)

  function add() {
    const id = addCustomer({ projectId: activeProjectId, name: 'New customer', kind: 'individual', code: `ST-${todayStr().slice(0, 4)}-${Math.floor(1000 + Math.random() * 8999)}`, phone: '', email: '', since: todayStr(), agent: '', avatarSeed: 'NC' })
    setSelected(id)
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[300px_1fr]">
      <Section title="Customers" actions={<button className="btn-primary px-3 py-1.5 text-sm" onClick={add}><Plus className="h-4 w-4" /> Add</button>}>
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <label htmlFor="cust-search" className="sr-only">Search customers</label>
          <input id="cust-search" className="input ps-9" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <ul className="max-h-[60vh] space-y-1 overflow-y-auto">
          {list.map((c) => (
            <li key={c.id}>
              <button onClick={() => setSelected(c.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-start ${c.id === selected ? 'bg-[#081426] text-white' : 'hover:bg-ink-50'}`}>
                {c.photo ? <img src={c.photo} alt="" className="h-9 w-9 rounded-full object-cover" /> : <span className="grid h-9 w-9 place-items-center rounded-full bg-gold-100 text-xs font-bold text-gold-800">{c.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{c.name}</span>
                  <span className={`block truncate text-xs ${c.id === selected ? 'text-white/60' : 'text-ink-400'}`}>{c.email || 'No sign-in email'}</span>
                </span>
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="px-3 py-4 text-sm text-ink-400">No customers.</li>}
        </ul>
      </Section>

      {customer ? <CustomerEditor key={customer.id} customer={customer} onDeleted={() => setSelected(null)} /> : (
        <div className="grid place-items-center rounded-2xl border border-dashed border-ink-200 p-12 text-sm text-ink-400"><UserRound className="mb-2 h-8 w-8" />Choose or add a customer.</div>
      )}
    </div>
  )
}

function CustomerEditor({ customer, onDeleted }: { customer: Customer; onDeleted: () => void }) {
  const { updateCustomer, deleteCustomer } = useStore()
  const mode = useSession((s) => s.mode)
  const patch = (p: Partial<Customer>) => updateCustomer(customer.id, p)

  return (
    <div className="space-y-5">
      <Section title={customer.name || 'Customer'} hint={customer.code}
        actions={<button className="btn-ghost px-3 py-1.5 text-sm text-rose-600" onClick={() => { if (confirmDelete(`${customer.name}, their contract and payments`)) { deleteCustomer(customer.id); onDeleted() } }}><Trash2 className="h-4 w-4" /> Delete customer</button>}>
        <div className="grid gap-5 lg:grid-cols-[1fr_180px]">
          <Grid>
            <TextField label="Full name" value={customer.name} onChange={(v) => patch({ name: v, avatarSeed: v.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() })} />
            <TextField label="Customer number" value={customer.code} onChange={(v) => patch({ code: v })} />
            <TextField label="Sign-in email" type="email" value={customer.email} onChange={(v) => patch({ email: v.trim() })}
              hint="The customer creates an account on the sign-in page with exactly this email, then sees only this record." />
            <SelectField label="Type" value={customer.kind} options={[{ value: 'individual', label: 'Person' }, { value: 'company', label: 'Company' }]} onChange={(v) => patch({ kind: v })} />
            <TextField label="Phone" type="tel" value={customer.phone} onChange={(v) => patch({ phone: v })} />
            <TextField label="WhatsApp" type="tel" value={customer.whatsapp} onChange={(v) => patch({ whatsapp: v })} />
            <TextField label="Address" value={customer.address} onChange={(v) => patch({ address: v })} />
            <TextField label="Occupation" value={customer.occupation} onChange={(v) => patch({ occupation: v })} />
            <TextField label="Sales advisor" value={customer.agent} onChange={(v) => patch({ agent: v })} />
            <TextField label="Customer since" type="date" value={customer.since} onChange={(v) => patch({ since: v })} />
          </Grid>
          <ImageField label="Photo" folder="customers" aspect="aspect-square" value={customer.photo} onChange={(url) => patch({ photo: url || undefined })} />
        </div>
        <div className="mt-4"><TextField label="Private notes (staff only)" multiline value={customer.notes} onChange={(v) => patch({ notes: v })} /></div>
        {mode === 'demo' && <p className="mt-3 text-xs text-ink-400">Demo mode: changes stay in this browser tab only.</p>}
      </Section>

      <ContractEditor customer={customer} />
    </div>
  )
}

function ContractEditor({ customer }: { customer: Customer }) {
  const contracts = useStore((s) => s.contracts)
  const units = useStore((s) => s.units)
  const projects = useStore((s) => s.projects)
  const payments = useStore((s) => s.payments)
  const { upsertContract, recordPayment, deletePayment, updateUnit } = useStore()
  const contract = contracts.find((c) => c.customerId === customer.id)
  const project = projects.find((p) => p.id === (contract?.projectId ?? customer.projectId)) ?? projects[0]
  const currency = project?.currency ?? 'AFN'
  const money = (n: number) => formatMoney(n, currency)

  const freeUnits = useMemo(() => units.filter((u) => u.saleable !== false && u.projectId === project?.id && (!u.customerId || u.customerId === customer.id)).sort((a, b) => a.floor - b.floor || a.code.localeCompare(b.code)), [units, project?.id, customer.id])

  const [plan, setPlan] = useState(() => ({
    unitId: contract?.unitId ?? freeUnits.find((u) => u.status === 'available')?.id ?? '',
    totalPrice: contract?.totalPrice ?? 0,
    downPayment: contract?.downPayment ?? 0,
    signedDate: contract?.signedDate ?? todayStr(),
    cadence: contract?.cadence ?? ('monthly' as Contract['cadence']),
    count: contract?.installments.length ?? 24,
    firstDue: contract?.installments[0]?.dueDate ?? addMonths(todayStr(), 1),
  }))

  const myPayments = payments.filter((p) => p.customerId === customer.id).sort((a, b) => b.date.localeCompare(a.date))
  const sum = contract ? contractSummary(contract) : null

  function saveSchedule() {
    if (!plan.unitId) { window.alert('Choose the apartment first.'); return }
    if (plan.totalPrice <= 0) { window.alert('Enter the total price.'); return }
    if (plan.count < 1) { window.alert('Enter how many installments.'); return }
    if (contract && !window.confirm('This replaces the installment schedule. Payments already recorded are kept and spread over the new schedule. Continue?')) return
    const step = plan.cadence === 'quarterly' ? 3 : 1
    const financed = Math.max(0, plan.totalPrice - plan.downPayment)
    const regular = Math.floor(financed / plan.count / 100) * 100
    const id = contract?.id ?? `contract-${customer.id}`
    const fresh: Installment[] = Array.from({ length: plan.count }, (_, i) => ({
      id: `${id}-inst-${i + 1}`, no: i + 1, dueDate: addMonths(plan.firstDue, i * step),
      amount: i === plan.count - 1 ? financed - regular * (plan.count - 1) : regular, paid: 0, status: 'upcoming' as const,
    }))
    const old = new Map(contract?.installments.map((i) => [i.no, i]) ?? [])
    const installments = allocate(fresh, installmentPaymentsTotal(payments, id), (no) => old.get(no)?.receiptId)
    upsertContract({ id, projectId: project!.id, customerId: customer.id, unitId: plan.unitId, signedDate: plan.signedDate, totalPrice: plan.totalPrice, downPayment: plan.downPayment, cadence: plan.cadence, termMonths: plan.count * step, installments })
    updateUnit(plan.unitId, { price: plan.totalPrice })
  }

  const [pay, setPay] = useState({ amount: 0, date: todayStr(), method: 'bank_transfer' as PaymentMethod, reference: '' })
  function addPayment() {
    if (!contract) return
    if (pay.amount <= 0) { window.alert('Enter the amount received.'); return }
    recordPayment({ contractId: contract.id, customerId: customer.id, amount: pay.amount, date: pay.date, method: pay.method, reference: pay.reference })
    setPay({ ...pay, amount: 0, reference: '' })
  }

  function removePayment(p: Payment) {
    if (!contract) return
    if (p.installmentNo === 0) { window.alert('This is the down payment. Change the down payment in the contract above instead.'); return }
    if (!confirmDelete(`the payment of ${money(p.amount)} on ${formatDate(p.date)}`)) return
    deletePayment(p.id)
    const rest = useStore.getState().payments
    upsertContract({ ...contract, installments: allocate(contract.installments.map((i) => ({ ...i, paid: 0 })), installmentPaymentsTotal(rest, contract.id), (no) => contract.installments.find((i) => i.no === no)?.receiptId) })
  }

  return (
    <>
      <Section title="Contract and installment plan" hint={contract ? 'Change any value and press “Save schedule” to rebuild the plan.' : 'This customer has no contract yet. Fill in the plan and press “Save schedule”.'}>
        {sum && (
          <div className="mb-5 grid gap-3 sm:grid-cols-4">
            {[['Total price', money(sum.total)], ['Paid', money(sum.paid)], ['Remaining', money(sum.remaining)], ['Next due', sum.nextDue ? `${money(sum.nextDue.amount - sum.nextDue.paid)} · ${formatDate(sum.nextDue.dueDate)}` : 'Fully paid']].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-ink-50 px-4 py-3"><div className="text-xs text-ink-400">{k}</div><div className="font-display text-sm font-bold text-[#14233b]">{v}</div></div>
            ))}
          </div>
        )}
        <Grid cols={4}>
          <SelectField label="Apartment" value={plan.unitId} options={[{ value: '', label: 'Choose…' }, ...freeUnits.map((u) => ({ value: u.id, label: `${u.code} · ${u.typeLabel} · ${u.areaM2} m²` }))]} onChange={(v) => setPlan({ ...plan, unitId: v, totalPrice: plan.totalPrice || units.find((u) => u.id === v)?.price || 0 })} />
          <NumberField label={`Total price (${currency})`} value={plan.totalPrice} onChange={(v) => setPlan({ ...plan, totalPrice: v })} step={1000} />
          <NumberField label="Down payment" value={plan.downPayment} onChange={(v) => setPlan({ ...plan, downPayment: v })} step={1000} />
          <TextField label="Contract signed" type="date" value={plan.signedDate} onChange={(v) => setPlan({ ...plan, signedDate: v })} />
          <SelectField label="Pays every" value={plan.cadence} options={[{ value: 'monthly', label: 'Month' }, { value: 'quarterly', label: '3 months' }]} onChange={(v) => setPlan({ ...plan, cadence: v })} />
          <NumberField label="Number of installments" value={plan.count} onChange={(v) => setPlan({ ...plan, count: Math.max(0, Math.round(v)) })} step={1} />
          <TextField label="First installment due" type="date" value={plan.firstDue} onChange={(v) => setPlan({ ...plan, firstDue: v })} />
          <div className="flex items-end"><button className="btn-primary w-full py-2.5" onClick={saveSchedule}>Save schedule</button></div>
        </Grid>
        {plan.count > 0 && plan.totalPrice > plan.downPayment && (
          <p className="mt-3 text-xs text-ink-500">Each installment ≈ {money(Math.floor((plan.totalPrice - plan.downPayment) / plan.count / 100) * 100)}; the last one takes the remainder.</p>
        )}

        {contract && (
          <div className="mt-5 max-h-[320px] overflow-auto rounded-xl border border-ink-100">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="sticky top-0 bg-white text-xs text-ink-400"><tr><th className="px-3 py-2 text-start">#</th><th className="text-start">Due</th><th className="text-start">Amount</th><th className="text-start">Paid</th><th className="text-start">Status</th></tr></thead>
              <tbody>
                {contract.installments.map((i) => (
                  <tr key={i.id} className="border-t border-ink-50">
                    <td className="px-3 py-1.5">{i.no}</td><td>{formatDate(i.dueDate)}</td><td>{money(i.amount)}</td><td>{money(i.paid)}</td>
                    <td><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${i.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : i.status === 'overdue' ? 'bg-rose-50 text-rose-700' : i.status === 'partial' || i.status === 'due' ? 'bg-amber-50 text-amber-700' : 'bg-ink-50 text-ink-500'}`}>{i.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {contract && (
        <Section title="Payments" hint="Recording a payment fills the oldest unpaid installments first and creates a receipt the customer can see.">
          <Grid cols={4}>
            <NumberField label={`Amount received (${currency})`} value={pay.amount} onChange={(v) => setPay({ ...pay, amount: v })} step={1000} />
            <TextField label="Date" type="date" value={pay.date} onChange={(v) => setPay({ ...pay, date: v })} />
            <SelectField label="Method" value={pay.method} options={METHODS} onChange={(v) => setPay({ ...pay, method: v })} />
            <TextField label="Reference" value={pay.reference} onChange={(v) => setPay({ ...pay, reference: v })} placeholder="Bank ref, cheque no…" />
          </Grid>
          <button className="btn-primary mt-4 px-4 py-2" onClick={addPayment}><Receipt className="h-4 w-4" /> Record payment</button>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-xs text-ink-400"><tr><th className="py-2 text-start">Date</th><th className="text-start">Amount</th><th className="text-start">Method</th><th className="text-start">Receipt</th><th /></tr></thead>
              <tbody>
                {myPayments.map((p) => (
                  <tr key={p.id} className="border-t border-ink-50">
                    <td className="py-1.5">{formatDate(p.date)}</td><td>{money(p.amount)}{p.installmentNo === 0 && <span className="ms-2 text-xs text-ink-400">down payment</span>}</td>
                    <td>{METHODS.find((m) => m.value === p.method)?.label}</td><td className="font-mono text-xs">{p.receiptId}</td>
                    <td className="text-end"><button aria-label="Delete payment" className="btn-ghost px-2 py-1 text-rose-600" onClick={() => removePayment(p)}><Trash2 className="h-4 w-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {myPayments.length === 0 && <p className="py-4 text-sm text-ink-400">No payments recorded.</p>}
          </div>
        </Section>
      )}
    </>
  )
}
