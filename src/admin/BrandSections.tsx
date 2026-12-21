import { ExternalLink, Plus, Trash2 } from 'lucide-react'
import { mapEmbedUrl, mapLinkUrl, useBrandStore, type BrandImages, type Branding } from '@/content/branding'
import { Grid, ImageField, Section, TextField, Toggle } from './fields'

function useEdit() {
  const branding = useBrandStore((s) => s.branding)
  const setBranding = useBrandStore((s) => s.setBranding)
  const patch = (p: Partial<Branding>) => setBranding({ ...branding, ...p })
  return { b: branding, patch }
}

export function BrandSection() {
  const { b, patch } = useEdit()
  return (
    <div className="space-y-5">
      <Section title="Names" hint="Shown in the sidebar, sign-in page, documents and footer.">
        <Grid>
          <TextField label="Brand name (English)" value={b.brandName} onChange={(v) => patch({ brandName: v })} />
          <TextField label="Brand name (Dari)" value={b.brandNameFa} onChange={(v) => patch({ brandNameFa: v })} rtl />
          <TextField label="Developer / company (English)" value={b.developerName} onChange={(v) => patch({ developerName: v })} />
          <TextField label="Developer / company (Dari)" value={b.developerNameFa} onChange={(v) => patch({ developerNameFa: v })} rtl />
          <TextField label="Short motto (English)" value={b.motto} onChange={(v) => patch({ motto: v })} />
          <TextField label="Short motto (Dari)" value={b.mottoFa} onChange={(v) => patch({ mottoFa: v })} rtl />
        </Grid>
      </Section>

      <Section title="Banner wording" hint="The large banner at the top of the customer portal and the sign-in page.">
        <Grid>
          <TextField label="Banner title" value={b.heroTitle} onChange={(v) => patch({ heroTitle: v })} />
          <TextField label="Banner second line" value={b.heroSubtitle} onChange={(v) => patch({ heroSubtitle: v })} />
          <TextField label="Banner line (Dari)" value={b.heroTitleFa} onChange={(v) => patch({ heroTitleFa: v })} rtl />
          <div />
          <TextField label="Small note (English)" value={b.heroNote} onChange={(v) => patch({ heroNote: v })} />
          <TextField label="Small note (Dari)" value={b.heroNoteFa} onChange={(v) => patch({ heroNoteFa: v })} rtl />
        </Grid>
      </Section>

      <Section title="Contact details" hint="Shown on the support cards, documents and sign-in page. Leave a field empty to hide it.">
        <Grid>
          <TextField label="Phone" type="tel" value={b.phone} onChange={(v) => patch({ phone: v })} />
          <TextField label="Second phone" type="tel" value={b.phone2} onChange={(v) => patch({ phone2: v })} />
          <TextField label="WhatsApp" type="tel" value={b.whatsapp} onChange={(v) => patch({ whatsapp: v })} />
          <TextField label="Email" type="email" value={b.email} onChange={(v) => patch({ email: v })} />
          <TextField label="Office hours" value={b.officeHours} onChange={(v) => patch({ officeHours: v })} />
          <TextField label="Footer text" value={b.footerText} onChange={(v) => patch({ footerText: v })} hint="Shown after “© year brand name”." />
        </Grid>
      </Section>

      <Section title="Building highlights" hint="Shown on the customer’s My Property page."
        actions={<button className="btn-outline px-3 py-1.5 text-sm" onClick={() => patch({ features: [...b.features, { en: '', fa: '' }] })}><Plus className="h-4 w-4" /> Add</button>}>
        <div className="space-y-3">
          {b.features.map((f, i) => (
            <div key={i} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <TextField label={`Highlight ${i + 1} (English)`} value={f.en} onChange={(v) => patch({ features: b.features.map((x, j) => (j === i ? { ...x, en: v } : x)) })} />
              <TextField label="Dari" rtl value={f.fa} onChange={(v) => patch({ features: b.features.map((x, j) => (j === i ? { ...x, fa: v } : x)) })} />
              <button aria-label={`Remove highlight ${i + 1}`} className="btn-ghost mb-0.5 px-2 py-2 text-rose-600" onClick={() => patch({ features: b.features.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Sign-in page">
        <Toggle label="Show “Try the demo” buttons" checked={b.showDemoButton} onChange={(v) => patch({ showDemoButton: v })}
          hint="Lets visitors explore the portal and management app with sample data, without an account. Nothing they do is saved. Turn this off once real customers use the site." />
      </Section>
    </div>
  )
}

const PICTURES: { key: keyof BrandImages; label: string; hint: string; aspect: string }[] = [
  { key: 'logo', label: 'Logo', hint: 'Square works best; a PNG with a transparent background looks cleanest.', aspect: 'aspect-square max-w-[180px]' },
  { key: 'hero', label: 'Main banner picture', hint: 'Wide picture of the building, at least 1920 px wide. Used on the portal banner, sign-in page and staff dashboard.', aspect: 'aspect-[16/9]' },
  { key: 'day', label: 'Daytime or aerial view', hint: 'Used in galleries and the inventory page.', aspect: 'aspect-[16/9]' },
  { key: 'closeUp', label: 'Tall picture of the building', hint: 'Used on the customer card and project tiles.', aspect: 'aspect-[3/4] max-w-[240px]' },
  { key: 'construction', label: 'Default construction picture', hint: 'Shown when a construction update has no photo of its own.', aspect: 'aspect-[16/9]' },
  { key: 'customerPhoto', label: 'Default customer picture', hint: 'Shown for customers who have no photo. Leave empty to show their initials.', aspect: 'aspect-square max-w-[140px]' },
]

export function PicturesSection() {
  const { b, patch } = useEdit()
  const setImage = (key: keyof BrandImages, url: string) => patch({ images: { ...b.images, [key]: url } })
  return (
    <div className="space-y-5">
      <Section title="Brand pictures" hint="Upload a file (or drag it onto the box) or paste a web address. Changes appear on the site straight away.">
        <div className="grid gap-6 md:grid-cols-2">
          {PICTURES.map((p) => (
            <ImageField key={p.key} label={p.label} hint={p.hint} aspect={p.aspect} folder="brand" value={b.images[p.key]} onChange={(url) => setImage(p.key, url)} allowClear={p.key === 'customerPhoto'} />
          ))}
        </div>
      </Section>

      <Section title="Showcase pictures (2–5)" hint="Shown together on the sign-in page, the customer banner and the staff dashboard. Use 2 to 5 pictures; each one is shown small, so even modest pictures stay sharp. The first picture gets the biggest tile."
        actions={b.showcase.length < 5 ? <button className="btn-outline px-3 py-1.5 text-sm" onClick={() => patch({ showcase: [...b.showcase, b.images.day] })}><Plus className="h-4 w-4" /> Add picture</button> : undefined}>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {b.showcase.map((url, i) => (
            <div key={i} className="relative">
              <ImageField label={i === 0 ? 'Picture 1 (main)' : `Picture ${i + 1}`} folder="showcase" value={url} allowClear={false}
                onChange={(v) => patch({ showcase: b.showcase.map((g, j) => (j === i ? v : g)) })} />
              {b.showcase.length > 2 && (
                <button className="btn-ghost absolute end-0 top-0 px-2 py-1 text-xs text-rose-600" onClick={() => patch({ showcase: b.showcase.filter((_, j) => j !== i) })}>
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Gallery" hint="Extra pictures for the property and construction galleries."
        actions={<button className="btn-outline px-3 py-1.5 text-sm" onClick={() => patch({ gallery: [...b.gallery, ''] })}><Plus className="h-4 w-4" /> Add picture</button>}>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {b.gallery.map((url, i) => (
            <div key={i} className="relative">
              <ImageField label={`Picture ${i + 1}`} folder="gallery" value={url} allowClear={false}
                onChange={(v) => patch({ gallery: b.gallery.map((g, j) => (j === i ? v : g)) })} />
              <button className="btn-ghost absolute end-0 top-0 px-2 py-1 text-xs text-rose-600" onClick={() => patch({ gallery: b.gallery.filter((_, j) => j !== i) })}>
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          ))}
          {b.gallery.length === 0 && <p className="text-sm text-ink-400">No gallery pictures yet.</p>}
        </div>
      </Section>
    </div>
  )
}

export function MapSection() {
  const { b, patch } = useEdit()
  return (
    <div className="space-y-5">
      <Section title="Address" hint="Shown on the support pages and sign-in page.">
        <Grid>
          <TextField label="Address (English)" value={b.address} onChange={(v) => patch({ address: v })} />
          <TextField label="Address (Dari)" value={b.addressFa} onChange={(v) => patch({ addressFa: v })} rtl />
          <TextField label="City (English)" value={b.city} onChange={(v) => patch({ city: v })} />
          <TextField label="City (Dari)" value={b.cityFa} onChange={(v) => patch({ cityFa: v })} rtl />
        </Grid>
      </Section>

      <Section title="Location map" hint="Type the place as you would search for it in Google Maps, or paste exact coordinates such as 36.7090, 67.1100 (in Google Maps, right-click the building and click the numbers to copy them).">
        <TextField label="Map location" value={b.mapQuery} onChange={(v) => patch({ mapQuery: v })} />
        <div className="mt-4 overflow-hidden rounded-xl border border-ink-100">
          {b.mapQuery.trim() ? (
            <iframe title="Location map preview" src={mapEmbedUrl(b.mapQuery)} className="h-[360px] w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          ) : <div className="grid h-[200px] place-items-center text-sm text-ink-400">Enter a location to show the map.</div>}
        </div>
        {b.mapQuery.trim() && (
          <a href={mapLinkUrl(b.mapQuery)} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline">
            Open in Google Maps <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </Section>
    </div>
  )
}
