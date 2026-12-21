import { motion } from 'framer-motion'
import { useBrand } from '@/content/branding'

// The 2–5 "showcase" pictures from Admin → Pictures. Showing several pictures
// at a modest size keeps each one sharp, instead of stretching one picture
// across a whole banner.
export function useShowcase(max = 5): string[] {
  const brand = useBrand()
  const list = brand.showcase.filter(Boolean)
  const fallback = [brand.images.hero, brand.images.day, brand.images.closeUp].filter(Boolean)
  return (list.length >= 2 ? list : [...list, ...fallback].filter((s, i, all) => all.indexOf(s) === i)).slice(0, max)
}

// Soft, blurred version of the main picture used as a banner background.
// Blur hides the low resolution and gives depth behind the sharp tiles.
export function BlurBackdrop({ src, className = '' }: { src: string; className?: string }) {
  return (
    <>
      <img src={src} alt="" aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-45 blur-2xl ${className}`} />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,.22),transparent_55%)]" />
    </>
  )
}

function Tile({ src, i, className = '', float = true }: { src: string; i: number; className?: string; float?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.08 * i, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative overflow-hidden rounded-2xl bg-[#0b1a33] shadow-[0_12px_30px_-10px_rgba(0,0,0,.65)] ring-1 ring-white/15 ${className}`}
    >
      <motion.img
        src={src}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]"
        animate={float ? { scale: [1, 1.035, 1] } : undefined}
        transition={float ? { duration: 14 + i * 2, repeat: Infinity, ease: 'easeInOut' } : undefined}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-white/5" />
      <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-[#e5c16f]/20" />
    </motion.div>
  )
}

// A row of tiles for wide, short banners. Shows fewer tiles on small screens.
export function ShowcaseStrip({ className = '', max = 4 }: { className?: string; max?: number }) {
  const pics = useShowcase(max)
  const hide = ['', '', 'hidden md:block', 'hidden lg:block', 'hidden xl:block']
  return (
    <div className={`flex items-stretch gap-2.5 ${className}`}>
      {pics.map((src, i) => (
        <Tile key={`${src}-${i}`} src={src} i={i} className={`${hide[i] ?? 'hidden xl:block'} ${i === 0 ? 'w-[150px] sm:w-[170px]' : 'w-[96px] sm:w-[118px]'} shrink-0`} />
      ))}
    </div>
  )
}

// Magazine-style grid for tall panels (sign-in page). Layout adapts to 2–5 pictures.
const LAYOUTS: Record<number, string[]> = {
  2: ['col-span-4 row-span-3', 'col-span-2 row-span-3'],
  3: ['col-span-4 row-span-3', 'col-span-2 row-span-2', 'col-span-2 row-span-1'],
  4: ['col-span-4 row-span-2', 'col-span-2 row-span-2', 'col-span-3 row-span-1', 'col-span-3 row-span-1'],
  5: ['col-span-4 row-span-2', 'col-span-2 row-span-1', 'col-span-2 row-span-1', 'col-span-3 row-span-1', 'col-span-3 row-span-1'],
}

export function ShowcaseMosaic({ className = '' }: { className?: string }) {
  const pics = useShowcase(5)
  const layout = LAYOUTS[Math.max(2, pics.length)] ?? LAYOUTS[5]
  return (
    <div className={`grid grid-cols-6 grid-rows-3 gap-3 ${className}`}>
      {pics.map((src, i) => (
        <Tile key={`${src}-${i}`} src={src} i={i} className={layout[i]} />
      ))}
    </div>
  )
}

// Small equal tiles that fill spare room inside a card.
export function ShowcaseRow({ className = '', start = 0, count = 3 }: { className?: string; start?: number; count?: number }) {
  const all = useShowcase(5)
  const pics = (all.length > start ? all.slice(start) : all).slice(0, count)
  return (
    <div className={`grid gap-2 ${className}`} style={{ gridTemplateColumns: `repeat(${pics.length}, minmax(0, 1fr))` }}>
      {pics.map((src, i) => (
        <Tile key={`${src}-${i}`} src={src} i={i} className="h-full min-h-[64px] !rounded-xl" />
      ))}
    </div>
  )
}
