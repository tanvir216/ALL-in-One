// TemplateCards.jsx — shared miniature preview cards for the Template Gallery.
// Used by the home page (first 5 of each) and by /templates (all of them).
// Every card links to its builder with the design/template pre-selected
// via a query param: /cover?design=<Name> or /cv?template=<Name>.
import Link from 'next/link'

// Miniature cover preview card.
export function CoverMini({ name, i }) {
  const hues = ['#F97316', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0d9488', '#db2777', '#4f46e5']
  const accent = hues[i % hues.length]
  return (
    <Link href={`/cover?design=${encodeURIComponent(name)}`} className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex h-36 flex-col items-center justify-center gap-1 p-3 text-center" style={{ borderTop: `6px solid ${accent}` }}>
        <p className="text-[10px] font-bold tracking-widest text-slate-800">UNIVERSITY NAME</p>
        <p className="text-[9px] text-slate-500">Department Name</p>
        <p className="mt-1 text-[10px] font-bold" style={{ color: accent }}>{name.toUpperCase()}</p>
        <p className="text-[11px] font-bold text-slate-800">Course Title</p>
      </div>
      <p className="border-t border-slate-100 px-3 py-2 text-center text-xs font-semibold text-slate-700 group-hover:text-brand-500">{name} →</p>
    </Link>
  )
}

// Miniature CV preview card.
export function CvMini({ name, i }) {
  const hues = ['#F97316', '#0B1F3A', '#9333ea', '#059669']
  const accent = hues[i % hues.length]
  return (
    <Link href={`/cv?template=${encodeURIComponent(name)}`} className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="h-36 p-3" style={{ borderLeft: `6px solid ${accent}` }}>
        <p className="text-xs font-bold text-slate-800">Your Name</p>
        <p className="text-[9px]" style={{ color: accent }}>Your Professional Title</p>
        <div className="mt-2 h-1.5 w-3/4 rounded bg-slate-200" />
        <div className="mt-1.5 h-1.5 w-2/3 rounded bg-slate-200" />
        <div className="mt-1.5 h-1.5 w-1/2 rounded bg-slate-200" />
        <p className="mt-2 text-[9px] font-semibold text-slate-500">EDUCATION · SKILLS · PROJECTS</p>
      </div>
      <p className="border-t border-slate-100 px-3 py-2 text-center text-xs font-semibold text-slate-700 group-hover:text-brand-500">{name} →</p>
    </Link>
  )
}
