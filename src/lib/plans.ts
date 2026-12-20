// Plan labels and areas. Sultanzada's own plan pictures are uploaded in
// Admin → Floor plans; until then each plan shows a neutral placeholder.
export const PLAN_PLACEHOLDER = './sultanzada/plan-placeholder.svg'

export interface PlanDef {
  label: string
  areaM2: number
  image?: string // served from /public/plans
}

export const PLAN_CATALOG: PlanDef[] = [
  { label: 'A-1', areaM2: 137, image: PLAN_PLACEHOLDER },
  { label: 'B-1', areaM2: 121, image: PLAN_PLACEHOLDER },
  { label: 'B-3', areaM2: 180, image: PLAN_PLACEHOLDER },
  { label: 'C-1', areaM2: 124, image: PLAN_PLACEHOLDER },
  { label: 'C-2', areaM2: 140, image: PLAN_PLACEHOLDER },
  { label: 'C-3', areaM2: 206, image: PLAN_PLACEHOLDER },
  { label: 'D-1', areaM2: 138, image: PLAN_PLACEHOLDER },
  { label: 'D-2', areaM2: 146, image: PLAN_PLACEHOLDER },
  { label: 'E-1', areaM2: 147, image: PLAN_PLACEHOLDER },
]

export function planByLabel(label?: string): PlanDef | undefined {
  if (!label) return undefined
  return PLAN_CATALOG.find((p) => p.label === label)
}

export function planImageFor(label?: string, override?: string): string | undefined {
  if (override) return override
  return planByLabel(label)?.image
}

// Plan options that actually have an image (for the "assign plan image" picker).
export const PLANS_WITH_IMAGE = PLAN_CATALOG.filter((p) => p.image)
