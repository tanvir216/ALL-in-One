// FormControls.jsx — small reusable form pieces shared by the builders,
// so the builder pages stay readable. Plain client components.
'use client'

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</span>
      {children}
    </label>
  )
}

export const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-orange-200'

export function Pill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
        active ? 'border-transparent bg-gradient-to-r from-orange-500 to-amber-400 text-white shadow-md shadow-orange-300/50' : 'border-slate-300 bg-white text-slate-700 hover:border-brand-500 hover:text-brand-600'
      }`}
    >
      {children}
    </button>
  )
}

// A collapsible group in the "Full Control" panel.
export function Collapsible({ title, children, defaultOpen = false }) {
  return (
    <details open={defaultOpen} className="rounded-2xl border border-slate-200 bg-slate-50/60">
      <summary className="cursor-pointer select-none px-4 py-3 text-sm font-bold text-navy-950">{title}</summary>
      <div className="space-y-4 border-t border-slate-200 px-4 py-4">{children}</div>
    </details>
  )
}

export function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
      <span className="text-slate-700">{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-orange-600" />
    </label>
  )
}

export function Swatches({ label, colors, value, onChange }) {
  return (
    <Field label={label}>
      <div className="flex flex-wrap items-center gap-2">
        {colors.map((c) => (
          <button
            key={c.name}
            type="button"
            title={c.name}
            aria-label={c.name}
            onClick={() => onChange(c.value)}
            className={`h-8 w-8 rounded-full border-2 ${value === c.value ? 'border-slate-900 ring-2 ring-orange-200' : 'border-slate-300 shadow'}`}
            style={{ backgroundColor: c.value }}
          />
        ))}
        <label className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-dashed border-slate-400 text-slate-500" title="Custom colour">
          +
          <input type="color" className="hidden" value={value} onChange={(e) => onChange(e.target.value)} />
        </label>
      </div>
    </Field>
  )
}
