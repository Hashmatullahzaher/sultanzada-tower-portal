import type { Contract, Installment } from '@/data/types'

// The demo runs on a fixed date so the sample data always looks the same.
// Live mode (real customers) uses the real date.
const DEMO_DATE = '2026-09-13'
let live = false

export function setLiveClock(on: boolean) {
  live = on
}

export function isLiveClock() {
  return live
}

// Today as YYYY-MM-DD in the visitor's own time zone.
export function todayStr(): string {
  if (!live) return DEMO_DATE
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function today(): Date {
  return new Date(`${todayStr()}T00:00:00Z`)
}

// Work out each installment's status from what is paid and today's date.
export function statusFor(inst: Pick<Installment, 'amount' | 'paid' | 'dueDate'>, now = todayStr()): Installment['status'] {
  if (inst.paid >= inst.amount && inst.amount > 0) return 'paid'
  if (inst.paid > 0) return 'partial'
  if (inst.dueDate < now) return 'overdue'
  if (inst.dueDate.slice(0, 7) === now.slice(0, 7)) return 'due'
  return 'upcoming'
}

export function withCurrentStatuses(c: Contract, now = todayStr()): Contract {
  return { ...c, installments: c.installments.map((i) => ({ ...i, status: statusFor(i, now) })) }
}
