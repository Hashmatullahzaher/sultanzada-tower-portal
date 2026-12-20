import { Database, LogOut, Plus, ShieldCheck, Trash2, UploadCloud } from 'lucide-react'
import { useStore } from '@/store/useStore'
import { adoptStartingContent, signOut, useSession } from '@/lib/backend'
import { backendConnected } from '@/lib/supabase'
import { todayStr } from '@/lib/clock'
import { useBrand } from '@/content/branding'
import { Grid, ImageField, NumberField, Section, TextField, Toggle, confirmDelete } from './fields'

export function ConstructionSection() {
  const updates = useStore((s) => s.constructionUpdates)
  const activeProjectId = useStore((s) => s.activeProjectId)
  const { addConstructionUpdate, updateConstructionUpdate, deleteConstructionUpdate } = useStore()
  const brand = useBrand()
  const list = updates.filter((u) => u.projectId === activeProjectId).sort((a, b) => b.date.localeCompare(a.date))

  function add() {
    const last = list[0]
    addConstructionUpdate({ projectId: activeProjectId, title: 'New update', date: todayStr(), thumbnailUrl: brand.images.construction, description: '', projectProgress: last?.projectProgress ?? 0, milestone: last?.milestone ?? 'Structure', published: false })
  }

  return (
    <Section title="Construction updates" hint="The newest published update sets the progress customers see. Unpublished updates are hidden from customers."
      actions={<button className="btn-primary px-3 py-1.5 text-sm" onClick={add}><Plus className="h-4 w-4" /> Add update</button>}>
      <div className="space-y-5">
        {list.map((u) => (
          <div key={u.id} className="grid gap-5 rounded-xl border border-ink-100 p-4 lg:grid-cols-[1fr_280px]">
            <div className="space-y-4">
              <Grid>
                <TextField label="Title" value={u.title} onChange={(v) => updateConstructionUpdate(u.id, { title: v })} />
                <TextField label="Date" type="date" value={u.date} onChange={(v) => updateConstructionUpdate(u.id, { date: v })} />
                <NumberField label="Overall progress (%)" value={u.projectProgress} onChange={(v) => updateConstructionUpdate(u.id, { projectProgress: Math.min(100, Math.max(0, v)) })} step={1} />
                <TextField label="Current stage" value={u.milestone} onChange={(v) => updateConstructionUpdate(u.id, { milestone: v })} hint="Foundation, Structure, Facade, Interior Work or Handover." />
              </Grid>
              <TextField label="What happened" multiline value={u.description} onChange={(v) => updateConstructionUpdate(u.id, { description: v })} />
              <TextField label="Video web address (optional)" type="url" value={u.videoUrl} onChange={(v) => updateConstructionUpdate(u.id, { videoUrl: v || undefined })} hint="A direct link to an MP4 file. Leave empty to show the photo only." />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Toggle label="Published (customers can see it)" checked={u.published} onChange={(v) => updateConstructionUpdate(u.id, { published: v })} />
                <button className="btn-ghost px-3 py-1.5 text-sm text-rose-600" onClick={() => { if (confirmDelete(`the update “${u.title}”`)) deleteConstructionUpdate(u.id) }}><Trash2 className="h-4 w-4" /> Delete</button>
              </div>
            </div>
            <ImageField label="Photo" folder="construction" value={u.thumbnailUrl} onChange={(url) => updateConstructionUpdate(u.id, { thumbnailUrl: url })} allowClear={false} />
          </div>
        ))}
        {list.length === 0 && <p className="text-sm text-ink-400">No updates yet.</p>}
      </div>
    </Section>
  )
}

export function SetupSection() {
  const mode = useSession((s) => s.mode)
  const email = useSession((s) => s.email)
  const settingsMissing = useSession((s) => s.settingsMissing)
  const saveState = useSession((s) => s.saveState)
  const lastSavedAt = useSession((s) => s.lastSavedAt)

  return (
    <div className="space-y-5">
      <Section title="Connection">
        <ul className="space-y-2 text-sm">
          <li className="flex items-center gap-2"><Database className="h-4 w-4 text-ink-400" /> Database: <strong>{backendConnected ? 'connected' : 'not connected — this build runs as a demo only'}</strong></li>
          <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-ink-400" /> Signed in as: <strong>{mode === 'admin' ? `${email} (admin)` : 'demo visitor'}</strong></li>
          {mode === 'admin' && <li className="text-ink-500">Last saved: {lastSavedAt ? new Date(lastSavedAt).toLocaleString() : saveState === 'idle' ? 'nothing changed yet' : '—'}</li>}
        </ul>
        {mode === 'admin' && <button className="btn-outline mt-4 px-3 py-1.5 text-sm" onClick={() => void signOut()}><LogOut className="h-4 w-4" /> Sign out</button>}
      </Section>

      {mode === 'admin' && settingsMissing && (
        <Section title="Start with the built-in content" hint="The database is empty. This saves the current Sultanzada brand, the sample building with its apartments and the sample customers, so you can edit them from here. You can delete the sample customers afterwards.">
          <button className="btn-primary px-4 py-2" onClick={adoptStartingContent}><UploadCloud className="h-4 w-4" /> Save starting content</button>
        </Section>
      )}

      <Section title="How customers get access">
        <ol className="list-decimal space-y-2 ps-5 text-sm text-ink-600">
          <li>In <strong>Customers</strong>, enter the customer’s email in “Sign-in email”.</li>
          <li>Send them the site address. They click <strong>Create an account</strong>, use that same email and choose a password.</li>
          <li>They open the confirmation email, then sign in. They see only their own apartment, payments and documents.</li>
        </ol>
        <p className="mt-3 text-sm text-ink-500">Someone who signs up with an email that is not on a customer record sees an empty portal with a note to contact the sales office.</p>
      </Section>

      <Section title="Adding another admin">
        <p className="text-sm text-ink-600">The person first creates an account on the sign-in page. Then, in Supabase, open <strong>SQL Editor</strong> and run:</p>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-[#081426] p-3 text-xs text-white">{`insert into public.admins (user_id)\nselect id from auth.users where email = 'their@email.com';`}</pre>
      </Section>
    </div>
  )
}
