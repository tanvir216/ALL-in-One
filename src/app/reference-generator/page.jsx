"use client";

import { Plus, Trash2 } from "lucide-react";
import { Field, Pill, inputCls } from "../../components/FormControls.jsx";
import {
  ToolShell,
  FormCard,
  PreviewCard,
  ActionButtons,
  useDraftState,
} from "../../components/StudentToolShell.jsx";
import { formatReference, formatReferenceIeee } from "../../lib/studentTools.js";
import { downloadTextPdf } from "../../lib/textPdf.js";

const EMPTY_REF = {
  kind: "book",
  authors: "",
  year: "",
  title: "",
  publisher: "",
  journal: "",
  volume: "",
  issue: "",
  pages: "",
  doi: "",
  siteName: "",
  date: "",
  url: "",
};
const DEFAULTS = { style: "APA", refs: [{ ...EMPTY_REF }] };
const KINDS = [
  { id: "book", label: "Book" },
  { id: "website", label: "Website" },
  { id: "journal", label: "Journal Article" },
];

export default function ReferenceGeneratorPage() {
  const [data, setData, set] = useDraftState("versityreport-reference-draft-v1", DEFAULTS);
  const formatted = data.refs
    .map((r, i) => (data.style === "IEEE" ? formatReferenceIeee(r, i + 1) : formatReference(r, data.style)))
    .filter(Boolean);
  const allText = formatted.join("\n\n");

  function updateRef(i, field, value) {
    setData((d) => ({
      ...d,
      refs: d.refs.map((r, j) => (j === i ? { ...r, [field]: value } : r)),
    }));
  }

  return (
    <ToolShell
      title="Reference Generator"
      subtitle="APA 7th, MLA 9th or IEEE references for books, websites and journal articles. Add as many as you need, then copy or download."
    >
      <FormCard>
        <Field label="Citation Style">
          <div className="flex gap-2">
            {["APA", "MLA", "IEEE"].map((s) => (
              <Pill key={s} active={data.style === s} onClick={() => set("style", s)}>
                {s}
              </Pill>
            ))}
          </div>
        </Field>
        {data.refs.map((ref, i) => (
          <div key={i} className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-navy-950">Reference {i + 1}</p>
              {data.refs.length > 1 && (
                <button
                  type="button"
                  aria-label="Remove reference"
                  onClick={() => setData((d) => ({ ...d, refs: d.refs.filter((_, j) => j !== i) }))}
                  className="rounded-full border border-red-300 bg-white px-2.5 py-1 text-xs font-semibold text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {KINDS.map((k) => (
                <Pill key={k.id} active={ref.kind === k.id} onClick={() => updateRef(i, "kind", k.id)}>
                  {k.label}
                </Pill>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Author(s)">
                <input className={inputCls} placeholder="Rahman, A.; Karim, S." value={ref.authors} onChange={(e) => updateRef(i, "authors", e.target.value)} />
              </Field>
              <Field label="Year">
                <input className={inputCls} placeholder="2024" value={ref.year} onChange={(e) => updateRef(i, "year", e.target.value)} />
              </Field>
            </div>
            <Field label="Title">
              <input className={inputCls} value={ref.title} onChange={(e) => updateRef(i, "title", e.target.value)} />
            </Field>
            {ref.kind === "book" && (
              <Field label="Publisher">
                <input className={inputCls} value={ref.publisher} onChange={(e) => updateRef(i, "publisher", e.target.value)} />
              </Field>
            )}
            {ref.kind === "journal" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Journal Name">
                  <input className={inputCls} value={ref.journal} onChange={(e) => updateRef(i, "journal", e.target.value)} />
                </Field>
                <Field label="Volume">
                  <input className={inputCls} value={ref.volume} onChange={(e) => updateRef(i, "volume", e.target.value)} />
                </Field>
                <Field label="Issue">
                  <input className={inputCls} value={ref.issue} onChange={(e) => updateRef(i, "issue", e.target.value)} />
                </Field>
                <Field label="Pages">
                  <input className={inputCls} placeholder="45–60" value={ref.pages} onChange={(e) => updateRef(i, "pages", e.target.value)} />
                </Field>
                <Field label="DOI (optional)">
                  <input className={inputCls} value={ref.doi} onChange={(e) => updateRef(i, "doi", e.target.value)} />
                </Field>
              </div>
            )}
            {ref.kind === "website" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Website Name">
                  <input className={inputCls} value={ref.siteName} onChange={(e) => updateRef(i, "siteName", e.target.value)} />
                </Field>
                <Field label="Date (optional)">
                  <input className={inputCls} placeholder="12 May 2024" value={ref.date} onChange={(e) => updateRef(i, "date", e.target.value)} />
                </Field>
                <Field label="URL">
                  <input className={inputCls} placeholder="https://…" value={ref.url} onChange={(e) => updateRef(i, "url", e.target.value)} />
                </Field>
              </div>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setData((d) => ({ ...d, refs: [...d.refs, { ...EMPTY_REF }] }))}
          className="btn-secondary"
        >
          <Plus size={16} /> Add Reference
        </button>
      </FormCard>

      <PreviewCard>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {data.style} References
        </p>
        {formatted.length ? (
          <div className="mt-3 space-y-4">
            {formatted.map((f, i) => (
              <p key={i} className="break-words pl-6 text-[15px] leading-relaxed text-slate-800 [text-indent:-1.5rem]">
                {f}
              </p>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            Fill in a reference on the left and it will appear here, formatted.
          </p>
        )}
        <ActionButtons
          copyText={allText}
          onDownload={() =>
            downloadTextPdf({
              fileName: "references.pdf",
              title: "References",
              subtitle: `${data.style} style`,
              sections: [{ lines: formatted.flatMap((f) => [f, ""]) }],
            })
          }
        />
      </PreviewCard>
    </ToolShell>
  );
}
