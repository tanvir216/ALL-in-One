// ToolLayout.jsx — shared shell for every PDF tool page:
// back link, title, description, "how it works" steps, error box.
'use client'

import Link from 'next/link'
import { ArrowLeft, AlertTriangle } from 'lucide-react'

export default function ToolLayout({ title, description, steps, error, children }) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <Link href="/tools" className="inline-flex items-center gap-1 text-sm font-medium text-brand-500 hover:text-brand-600">
        <ArrowLeft size={15} /> All PDF Tools
      </Link>
      <h1 className="mt-4 font-display text-3xl font-bold text-navy-950">{title}</h1>
      <p className="mt-2 text-slate-600">{description}</p>
      <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
        🔒 100% private — your files never leave this device
      </p>

      {steps && (
        <ol className="mt-6 grid gap-3 rounded-3xl border border-slate-200 bg-white p-5 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s} className="flex gap-2 text-sm text-slate-600">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-amber-400 text-xs font-bold text-white">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      )}

      {error && (
        <div className="mt-6 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertTriangle size={17} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-6">{children}</div>
    </main>
  )
}
