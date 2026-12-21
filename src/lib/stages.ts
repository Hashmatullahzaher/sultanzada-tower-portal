// Building stages shown to customers. A construction update's "milestone"
// is one of these English names.
export const STAGES = [
  { en: 'Foundation', fa: 'فوندیشن' },
  { en: 'Structure', fa: 'اسکلت' },
  { en: 'Facade', fa: 'نمای ساختمان' },
  { en: 'Interior Work', fa: 'کارهای داخلی' },
  { en: 'Handover', fa: 'تحویل' },
] as const

export function stageIndexOf(milestone: string | undefined): number {
  if (!milestone) return 0
  const m = milestone.toLowerCase()
  const i = STAGES.findIndex((s) => m.startsWith(s.en.toLowerCase().split(' ')[0]))
  return Math.max(0, i)
}
