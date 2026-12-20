import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { useStore } from '@/store/useStore'
import type { Floor, FloorUse, Unit, UnitKind, UnitStatus } from '@/data/types'
import { formatMoney } from '@/lib/format'
import { Grid, ImageField, NumberField, Section, SelectField, TextField, confirmDelete } from './fields'

const FLOOR_USES: { value: FloorUse; label: string }[] = [
  { value: 'residential', label: 'Residential' }, { value: 'commercial', label: 'Commercial' }, { value: 'amenity', label: 'Amenities' },
  { value: 'parking', label: 'Parking' }, { value: 'basement', label: 'Basement' }, { value: 'mixed', label: 'Mixed' },
]

export const UNIT_STATUSES: { value: UnitStatus; label: string }[] = [
  { value: 'available', label: 'Available' }, { value: 'reserved', label: 'Reserved' }, { value: 'under_contract', label: 'Under contract' },
  { value: 'sold', label: 'Sold' }, { value: 'on_hold', label: 'On hold' },
]

const UNIT_KINDS: { value: UnitKind; label: string }[] = [
  { value: 'residential', label: 'Apartment' }, { value: 'commercial', label: 'Shop / office' }, { value: 'parking', label: 'Parking' }, { value: 'amenity', label: 'Amenity' },
]

function useProject() {
  const projects = useStore((s) => s.projects)
  const activeProjectId = useStore((s) => s.activeProjectId)
  return projects.find((p) => p.id === activeProjectId) ?? projects[0]
}

export function ProjectPicker() {
  const projects = useStore((s) => s.projects)
  const activeProjectId = useStore((s) => s.activeProjectId)
  const setActiveProject = useStore((s) => s.setActiveProject)
  if (projects.length < 2) return null
  return (
    <div className="w-64">
      <SelectField label="Project" value={activeProjectId} options={projects.map((p) => ({ value: p.id, label: p.name }))} onChange={setActiveProject} />
    </div>
  )
}

export function BuildingSection() {
  const project = useProject()
  const blocks = useStore((s) => s.blocks)
  const floors = useStore((s) => s.floors)
  const units = useStore((s) => s.units)
  const { updateProject, updateBlock, addBlock, addFloor, updateFloor, deleteFloor } = useStore()
  const projectBlocks = blocks.filter((b) => b.projectId === project?.id)
  const [blockId, setBlockId] = useState(projectBlocks[0]?.id ?? '')
  const block = projectBlocks.find((b) => b.id === blockId) ?? projectBlocks[0]
  const blockFloors = floors.filter((f) => f.blockId === block?.id).sort((a, b) => b.level - a.level)

  if (!project) return <p className="text-sm text-ink-500">No project yet.</p>

  function newFloor() {
    if (!block) return
    const top = blockFloors.reduce((m, f) => Math.max(m, f.level), 0)
    const level = top + 1
    addFloor(block.id, { level, label: `Floor ${level}`, use: 'residential', name: 'Residential' })
    updateBlock(block.id, { floors: blockFloors.length + 1 })
  }

  return (
    <div className="space-y-5">
      <Section title="Project">
        <Grid>
          <TextField label="Project name" value={project.name} onChange={(v) => updateProject(project.id, { name: v })} />
          <TextField label="City" value={project.city} onChange={(v) => updateProject(project.id, { city: v })} />
          <TextField label="Currency" value={project.currency} onChange={(v) => updateProject(project.id, { currency: v.toUpperCase() })} hint="For example AFN or USD. Used for every price and payment." />
          <SelectField label="Sales status" value={project.status} options={[{ value: 'selling', label: 'Selling' }, { value: 'active', label: 'Active' }, { value: 'planning', label: 'Planning' }]} onChange={(v) => updateProject(project.id, { status: v })} />
        </Grid>
        <div className="mt-4"><TextField label="Description" multiline value={project.description} onChange={(v) => updateProject(project.id, { description: v })} /></div>
      </Section>

      <Section title="Buildings" hint="A project can have one or more buildings (blocks)."
        actions={<button className="btn-outline px-3 py-1.5 text-sm" onClick={() => setBlockId(addBlock({ name: `Building ${projectBlocks.length + 1}`, floors: 0, footprintM2: 0, unitCount: 0, mix: 'Residential', heightM: 0 }))}><Plus className="h-4 w-4" /> Add building</button>}>
        <div className="mb-4 flex flex-wrap gap-2">
          {projectBlocks.map((b) => (
            <button key={b.id} onClick={() => setBlockId(b.id)} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${b.id === block?.id ? 'bg-[#081426] text-white' : 'bg-ink-50 text-ink-600 hover:bg-ink-100'}`}>{b.name}</button>
          ))}
        </div>
        {block && (
          <Grid cols={4}>
            <TextField label="Building name" value={block.name} onChange={(v) => updateBlock(block.id, { name: v })} />
            <TextField label="Use" value={block.mix} onChange={(v) => updateBlock(block.id, { mix: v })} />
            <NumberField label="Height (m)" value={block.heightM} onChange={(v) => updateBlock(block.id, { heightM: v })} />
            <NumberField label="Footprint (m²)" value={block.footprintM2} onChange={(v) => updateBlock(block.id, { footprintM2: v })} />
          </Grid>
        )}
      </Section>

      {block && (
        <Section title={`Floors of ${block.name}`} hint="Top floor first. Deleting a floor also deletes its apartments."
          actions={<button className="btn-outline px-3 py-1.5 text-sm" onClick={newFloor}><Plus className="h-4 w-4" /> Add floor on top</button>}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr className="text-start text-xs text-ink-400"><th className="py-2 text-start">Level</th><th className="text-start">Label</th><th className="text-start">Use</th><th className="text-start">Description</th><th className="text-start">Units</th><th /></tr></thead>
              <tbody>
                {blockFloors.map((f: Floor) => (
                  <tr key={f.id} className="border-t border-ink-50">
                    <td className="py-1.5 pe-2"><input aria-label="Level" className="input w-20 py-1.5" type="number" value={f.level} onChange={(e) => updateFloor(f.id, { level: Number(e.target.value) })} /></td>
                    <td className="pe-2"><input aria-label="Label" className="input py-1.5" value={f.label} onChange={(e) => updateFloor(f.id, { label: e.target.value })} /></td>
                    <td className="pe-2">
                      <select aria-label="Use" className="input py-1.5" value={f.use} onChange={(e) => updateFloor(f.id, { use: e.target.value as FloorUse })}>
                        {FLOOR_USES.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
                      </select>
                    </td>
                    <td className="pe-2"><input aria-label="Description" className="input py-1.5" value={f.name ?? ''} onChange={(e) => updateFloor(f.id, { name: e.target.value })} /></td>
                    <td className="pe-2 text-ink-500">{units.filter((u) => u.floorId === f.id).length}</td>
                    <td className="text-end">
                      <button aria-label={`Delete ${f.label}`} className="btn-ghost px-2 py-1 text-rose-600" onClick={() => {
                        if (confirmDelete(`${f.label} and its ${units.filter((u) => u.floorId === f.id).length} units`)) { deleteFloor(f.id); updateBlock(block.id, { floors: Math.max(0, blockFloors.length - 1) }) }
                      }}><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {blockFloors.length === 0 && <p className="py-4 text-sm text-ink-400">No floors yet. Add the first one.</p>}
          </div>
        </Section>
      )}
    </div>
  )
}

const PAGE = 40

export function ApartmentsSection() {
  const project = useProject()
  const allUnits = useStore((s) => s.units)
  const floors = useStore((s) => s.floors)
  const blocks = useStore((s) => s.blocks)
  const customers = useStore((s) => s.customers)
  const { updateUnit, addUnit, deleteUnit } = useStore()
  const [floorFilter, setFloorFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | UnitStatus>('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [openId, setOpenId] = useState<string | null>(null)

  const projectFloors = floors.filter((f) => f.projectId === project?.id).sort((a, b) => a.level - b.level)
  const units = useMemo(() => allUnits
    .filter((u) => u.projectId === project?.id)
    .filter((u) => floorFilter === 'all' || u.floorId === floorFilter)
    .filter((u) => statusFilter === 'all' || u.status === statusFilter)
    .filter((u) => !query.trim() || `${u.code} ${u.typeLabel} ${u.planLabel ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => a.floor - b.floor || a.code.localeCompare(b.code)),
  [allUnits, project?.id, floorFilter, statusFilter, query])
  const pages = Math.max(1, Math.ceil(units.length / PAGE))
  const shown = units.slice(page * PAGE, page * PAGE + PAGE)

  if (!project) return null

  function add() {
    const floor = projectFloors.find((f) => f.id === floorFilter) ?? projectFloors.find((f) => f.use === 'residential') ?? projectFloors[0]
    if (!floor) { window.alert('Add a floor first (Building & floors).'); return }
    const id = addUnit({ blockId: floor.blockId, projectId: project!.id, floorId: floor.id, code: `${floor.level}-new`, floor: floor.level, kind: 'residential', typeLabel: '2-Bed Apartment', areaM2: 120, price: 0, status: 'available', saleable: true, bedrooms: 2, bathrooms: 1, livingRooms: 1 })
    setOpenId(id)
  }

  return (
    <div className="space-y-5">
      <Section title="Apartments and shops" hint="Click a row to change its details, floor plan picture and price."
        actions={<button className="btn-primary px-3 py-1.5 text-sm" onClick={add}><Plus className="h-4 w-4" /> Add apartment</button>}>
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="apt-search">Search</label>
            <input id="apt-search" className="input" placeholder="Code, type or plan" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0) }} />
          </div>
          <SelectField label="Floor" value={floorFilter} options={[{ value: 'all', label: 'All floors' }, ...projectFloors.map((f) => ({ value: f.id, label: `${f.label}${f.name ? ` · ${f.name}` : ''}` }))]} onChange={(v) => { setFloorFilter(v); setPage(0) }} />
          <SelectField label="Status" value={statusFilter} options={[{ value: 'all' as const, label: 'All statuses' }, ...UNIT_STATUSES]} onChange={(v) => { setStatusFilter(v); setPage(0) }} />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr className="text-xs text-ink-400"><th className="py-2 text-start">Code</th><th className="text-start">Floor</th><th className="text-start">Type</th><th className="text-start">Area</th><th className="text-start">Price</th><th className="text-start">Status</th><th className="text-start">Customer</th></tr></thead>
            <tbody>
              {shown.map((u) => {
                const owner = customers.find((c) => c.id === u.customerId)
                const open = openId === u.id
                return [
                  <tr key={u.id} onClick={() => setOpenId(open ? null : u.id)} className={`cursor-pointer border-t border-ink-50 hover:bg-ink-50 ${open ? 'bg-gold-50' : ''}`}>
                    <td className="py-2 font-semibold text-[#14233b]">{u.code}</td>
                    <td>{floors.find((f) => f.id === u.floorId)?.label ?? u.floor}</td>
                    <td>{u.typeLabel}</td>
                    <td>{u.areaM2} m²</td>
                    <td>{u.price ? formatMoney(u.price, project.currency) : '—'}</td>
                    <td>{UNIT_STATUSES.find((s) => s.value === u.status)?.label}</td>
                    <td className="text-ink-500">{owner?.name ?? ''}</td>
                  </tr>,
                  open && (
                    <tr key={`${u.id}-edit`} className="bg-gold-50/40">
                      <td colSpan={7} className="p-4">
                        <UnitEditor unit={u} floors={projectFloors} blocks={blocks.filter((b) => b.projectId === project.id).map((b) => ({ id: b.id, name: b.name }))}
                          onChange={(p) => updateUnit(u.id, p)} onDelete={() => { if (confirmDelete(`unit ${u.code}`)) { deleteUnit(u.id); setOpenId(null) } }} />
                      </td>
                    </tr>
                  ),
                ]
              })}
            </tbody>
          </table>
          {units.length === 0 && <p className="py-6 text-center text-sm text-ink-400">No units match.</p>}
        </div>

        <div className="mt-4 flex items-center justify-between text-sm text-ink-500">
          <span>{units.length} units</span>
          <div className="flex items-center gap-2">
            <button aria-label="Previous page" className="btn-ghost px-2 py-1" disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4 rtl:rotate-180" /></button>
            <span>Page {page + 1} of {pages}</span>
            <button aria-label="Next page" className="btn-ghost px-2 py-1" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4 rtl:rotate-180" /></button>
          </div>
        </div>
      </Section>

      <FloorPlansSection />
    </div>
  )
}

function UnitEditor({ unit, floors, blocks, onChange, onDelete }: { unit: Unit; floors: Floor[]; blocks: { id: string; name: string }[]; onChange: (p: Partial<Unit>) => void; onDelete: () => void }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
      <div className="space-y-4">
        <Grid cols={4}>
          <TextField label="Code" value={unit.code} onChange={(v) => onChange({ code: v })} />
          <SelectField label="Floor" value={unit.floorId} options={floors.map((f) => ({ value: f.id, label: f.label }))}
            onChange={(v) => { const f = floors.find((x) => x.id === v); if (f) onChange({ floorId: f.id, floor: f.level, blockId: f.blockId }) }} />
          <SelectField label="Kind" value={unit.kind} options={UNIT_KINDS} onChange={(v) => onChange({ kind: v, saleable: v !== 'amenity' })} />
          <SelectField label="Status" value={unit.status} options={UNIT_STATUSES} onChange={(v) => onChange({ status: v })} />
          <TextField label="Type label" value={unit.typeLabel} onChange={(v) => onChange({ typeLabel: v })} />
          <NumberField label="Area (m²)" value={unit.areaM2} onChange={(v) => onChange({ areaM2: v })} />
          <NumberField label="Price" value={unit.price} onChange={(v) => onChange({ price: v })} step={1000} />
          <TextField label="View" value={unit.view} onChange={(v) => onChange({ view: v })} />
          <NumberField label="Bedrooms" value={unit.bedrooms} onChange={(v) => onChange({ bedrooms: v })} step={1} />
          <NumberField label="Bathrooms" value={unit.bathrooms} onChange={(v) => onChange({ bathrooms: v })} step={1} />
          <NumberField label="Living rooms" value={unit.livingRooms} onChange={(v) => onChange({ livingRooms: v })} step={1} />
          <TextField label="Plan name" value={unit.planLabel} onChange={(v) => onChange({ planLabel: v || undefined })} hint="e.g. A-1" />
        </Grid>
        {blocks.length > 1 && <p className="text-xs text-ink-400">Building: {blocks.find((b) => b.id === unit.blockId)?.name}</p>}
        <button className="btn-ghost px-3 py-1.5 text-sm text-rose-600" onClick={onDelete}><Trash2 className="h-4 w-4" /> Delete this unit</button>
      </div>
      <ImageField label="Floor plan picture" folder="plans" aspect="aspect-[4/3]" value={unit.planImage} onChange={(url) => onChange({ planImage: url || undefined })} />
    </div>
  )
}

// Set one floor-plan picture for every unit that shares a plan name.
function FloorPlansSection() {
  const units = useStore((s) => s.units)
  const project = useProject()
  const updateUnit = useStore((s) => s.updateUnit)
  const plans = useMemo(() => {
    const map = new Map<string, { label: string; image?: string; count: number }>()
    units.filter((u) => u.projectId === project?.id && u.planLabel).forEach((u) => {
      const p = map.get(u.planLabel!) ?? { label: u.planLabel!, image: u.planImage, count: 0 }
      p.count += 1
      if (!p.image && u.planImage) p.image = u.planImage
      map.set(u.planLabel!, p)
    })
    return [...map.values()].sort((a, b) => a.label.localeCompare(b.label))
  }, [units, project?.id])

  function setPlan(label: string, url: string) {
    units.filter((u) => u.projectId === project?.id && u.planLabel === label).forEach((u) => updateUnit(u.id, { planImage: url || undefined }))
  }

  return (
    <Section title="Floor plans" hint="Each plan name (A-1, B-1 …) has one picture. Changing it here updates every unit with that plan. To give a unit a plan, set its “Plan name” above.">
      {plans.length === 0 ? <p className="text-sm text-ink-400">No units have a plan name yet.</p> : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((p) => (
            <ImageField key={p.label} label={`Plan ${p.label} · ${p.count} units`} folder="plans" aspect="aspect-[4/3]" value={p.image} onChange={(url) => setPlan(p.label, url)} />
          ))}
        </div>
      )}
    </Section>
  )
}
