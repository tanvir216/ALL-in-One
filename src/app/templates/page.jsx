// templates/page.jsx — the dedicated Templates page (/templates).
// Two separate sections: all 24 Cover Page Designs and all 10 CV Templates.
// Every card deep-links to its builder with the design/template pre-selected
// (/cover?design=<Name> / /cv?template=<Name>). Server Component — no client JS needed.
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { DESIGN_NAMES } from '../../components/cover/coverDesigns.js'
import { CV_TEMPLATE_NAMES } from '../../components/cv/cvTemplates.js'
import { CoverMini, CvMini } from '../../components/TemplateCards.jsx'

export const metadata = {
  title: 'Templates — VersityReport',
  description: 'Browse all 24 cover page designs and all 10 CV templates. Click any card to open its builder.',
}

export default function TemplatesPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <Link href="/" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-500 hover:text-brand-600">
        <ArrowLeft size={15} /> Back to Home
      </Link>
      <h1 className="mt-4 text-center font-display text-4xl font-bold text-navy-950">Templates</h1>
      <p className="mx-auto mt-2 max-w-2xl text-center text-slate-600">
        Every design in one place — click any card to open its builder with that design already selected.
      </p>

      {/* ---------- COVER PAGE DESIGNS (ALL 24) ---------- */}
      <section id="cover-designs" className="scroll-mt-24">
        <h2 className="mt-12 font-display text-2xl font-bold text-navy-950">Cover Page Designs ({DESIGN_NAMES.length})</h2>
        <p className="mt-1 text-sm text-slate-600">
          Professional cover pages for assignments, lab reports and projects — pick a design and start building.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {DESIGN_NAMES.map((name, i) => <CoverMini key={name} name={name} i={i} />)}
        </div>
        <div className="mt-6 text-center">
          <Link href="/cover" className="btn-primary">Open the Cover Page Builder <ArrowRight size={16} /></Link>
        </div>
      </section>

      {/* ---------- CV TEMPLATES (ALL 10) ---------- */}
      <section id="cv-templates" className="scroll-mt-24">
        <h2 className="mt-16 font-display text-2xl font-bold text-navy-950">CV Templates ({CV_TEMPLATE_NAMES.length})</h2>
        <p className="mt-1 text-sm text-slate-600">
          Modern, professional CV templates — pick one and build a job-ready CV with live preview.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {CV_TEMPLATE_NAMES.map((name, i) => <CvMini key={name} name={name} i={i} />)}
        </div>
        <div className="mt-6 text-center">
          <Link href="/cv" className="btn-primary">Open the CV Builder <ArrowRight size={16} /></Link>
        </div>
      </section>
    </main>
  )
}
