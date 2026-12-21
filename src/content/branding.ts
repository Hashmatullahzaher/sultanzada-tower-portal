import { create } from 'zustand'

// ── Brand settings ────────────────────────────────────────────────────────────
// Everything the admin panel can change about the look of the site: names,
// wording, pictures, contact details and the location map. The defaults below
// are the starting values for Sultanzada Tower (taken from the client's
// marketing posters); the live values come from Supabase once it is connected.

export interface BrandImages {
  logo: string // brand mark (sidebar, login, documents)
  hero: string // main banner picture (portal + staff dashboard)
  day: string // daytime / aerial view (galleries, inventory)
  closeUp: string // tall picture of the building (cards, project tiles)
  construction: string // default picture for construction updates
  customerPhoto: string // picture shown for the signed-in customer when none uploaded
}

export interface Branding {
  brandName: string
  brandNameFa: string
  developerName: string
  developerNameFa: string
  motto: string
  mottoFa: string
  heroTitle: string
  heroSubtitle: string
  heroTitleFa: string
  heroNote: string
  heroNoteFa: string
  city: string
  cityFa: string
  address: string
  addressFa: string
  phone: string
  phone2: string
  whatsapp: string
  email: string
  mapQuery: string // address or "lat,lng" used for the Google map
  officeHours: string
  footerText: string
  images: BrandImages
  gallery: string[] // extra pictures for the property / construction galleries
  showcase: string[] // 2–5 pictures shown together on the banners (sign-in, portal, dashboard)
  features: { en: string; fa: string }[] // building highlights on the My Property page
  showDemoButton: boolean // show "Try the demo" on the sign-in page
}

export const DEFAULT_BRANDING: Branding = {
  brandName: 'Sultanzada Tower',
  brandNameFa: 'سلطانزاده تاور',
  developerName: 'Sultanzada Tower',
  developerNameFa: 'سلطانزاده تاور',
  motto: 'Your Ideal Home Awaits',
  mottoFa: 'خانه ایده‌آل شما',
  heroTitle: 'Your Ideal Home Awaits',
  heroSubtitle: 'At Sultanzada Tower',
  heroTitleFa: 'جایگاه زندگی رویایی تان را تجربه می‌کنید!',
  heroNote: 'Long-term installment sales are open',
  heroNoteFa: 'فروشات با اقساط بلند مدت جریان دارد',
  city: 'Mazar-i-Sharif',
  cityFa: 'مزار شریف',
  address: 'Karte Ariana, Mazar-i-Sharif',
  addressFa: 'کارته آریانا - مزار شریف',
  phone: '+93 786 000 222',
  phone2: '+93 706 000 222',
  whatsapp: '+93 786 000 222',
  email: '',
  mapQuery: 'Karte Ariana, Mazar-i-Sharif, Afghanistan',
  officeHours: 'Saturday – Thursday · 8:00 – 17:00',
  footerText: 'All rights reserved.',
  images: {
    logo: './sultanzada/logo.png',
    hero: './sultanzada/tower-night.jpg',
    day: './sultanzada/tower-day.jpg',
    closeUp: './sultanzada/tower-portrait.jpg',
    construction: './sultanzada/tower-day.jpg',
    customerPhoto: '',
  },
  gallery: ['./sultanzada/tower-aerial.jpg', './sultanzada/tower-night-poster.jpg', './sultanzada/tower-day-poster.jpg'],
  showcase: ['./sultanzada/tower-night.jpg', './sultanzada/tower-day.jpg', './sultanzada/tower-portrait.jpg', './sultanzada/tower-rooftops.jpg', './sultanzada/tower-dome.jpg'],
  features: [
    { en: 'Grander design with a modern-classic facade', fa: 'طراحی باشکوه‌تر با نمای مدرن کلاسیک' },
    { en: 'Larger windows that bring in more light', fa: 'پنجره‌های بزرگتر با نورگیری بیشتر' },
    { en: 'Deeper terraces with wider views', fa: 'تراس‌های عمیق‌تر با چشم‌انداز وسیع‌تر' },
    { en: 'Premium materials that last longer', fa: 'متریال لوکس‌تر با دوام و ماندگاری بیشتر' },
  ],
  showDemoButton: true,
}

// Fill any missing field from the defaults, so older saved settings keep working
// when new fields are added.
export function withDefaults(raw: Partial<Branding> | null | undefined): Branding {
  const r = raw ?? {}
  return {
    ...DEFAULT_BRANDING,
    ...r,
    images: { ...DEFAULT_BRANDING.images, ...(r.images ?? {}) },
    gallery: Array.isArray(r.gallery) ? r.gallery : DEFAULT_BRANDING.gallery,
    showcase: Array.isArray(r.showcase) && r.showcase.filter(Boolean).length ? r.showcase : DEFAULT_BRANDING.showcase,
    features: Array.isArray(r.features) ? r.features : DEFAULT_BRANDING.features,
  }
}

interface BrandStore {
  branding: Branding
  setBranding: (b: Branding) => void
}

export const useBrandStore = create<BrandStore>((set) => ({
  branding: DEFAULT_BRANDING,
  setBranding: (b) => set({ branding: withDefaults(b) }),
}))

// Current brand pictures, for code that reads them during render (re-renders come from the page).
export function brandImages(): BrandImages {
  return useBrandStore.getState().branding.images
}

export function useBrand(): Branding {
  return useBrandStore((s) => s.branding)
}

// Fill {brand}, {brandFa}, {city}, {cityFa}, {developer} placeholders in a text.
export function fillBrand(text: string, b: Branding = useBrandStore.getState().branding): string {
  if (!text.includes('{')) return text
  return text
    .replace(/\{brand\}/g, b.brandName)
    .replace(/\{brandFa\}/g, b.brandNameFa)
    .replace(/\{city\}/g, b.city)
    .replace(/\{cityFa\}/g, b.cityFa)
    .replace(/\{developer\}/g, b.developerName)
    .replace(/\{developerFa\}/g, b.developerNameFa)
}

export function mapEmbedUrl(query: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`
}

export function mapLinkUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}
