"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Download,
  Printer,
  RotateCcw,
  Save,
  FolderOpen,
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import CvPreview from "../../components/cv/CvPreview.jsx";
import {
  CV_TEMPLATE_NAMES,
  CV_FONTS,
  CV_BG_COLORS,
  CV_SECTIONS,
} from "../../components/cv/cvTemplates.js";
import { ACCENT_COLORS as COVER_ACCENTS } from "../../components/cover/coverDesigns.js";
import {
  downloadPdf,
  readImageFile,
  saveDraft,
  loadDraft,
  clearDraft,
} from "../../lib/pdf.js";
import { CV_DRAFT_KEY } from "../../lib/config.js";
import { buildCvTextLines } from "../../lib/studentTools.js";
import { downloadCvAtsPdf } from "../../lib/textPdf.js";
import {
  Field,
  Pill,
  Collapsible,
  Toggle,
  Swatches,
  ImageUpload,
  inputCls,
} from "../../components/FormControls.jsx";

const DEFAULTS = {
  name: "",
  title: "",
  email: "",
  phone: "",
  address: "",
  github: "",
  linkedin: "",
  portfolio: "",
  dob: "",
  nationality: "",
  objective: "",
  summary: "",
  education: [{ degree: "", institution: "", year: "", result: "" }],
  experience: [{ role: "", company: "", duration: "", description: "" }],
  skills: "",
  languages: "",
  projects: "",
  certifications: "",
  awards: "",
  hobbies: "",
  reference: "",
  template: "Professional",
  accent: "#F97316",
  bgColor: "#ffffff",
  fontFamily: "Arial",
  fontSize: "Medium",
  lineSpacing: "Normal",
  photo: null,
  photoShape: "Round",
  photoSize: 96,
  show: {
    objective: true,
    summary: true,
    education: true,
    experience: true,
    skills: true,
    languages: true,
    projects: true,
    certifications: true,
    awards: true,
    hobbies: true,
    reference: true,
  },
};

const FONT_SIZES = ["Small", "Medium", "Large"];
const LINE_SPACINGS = ["Tight", "Normal", "Relaxed"];
const PHOTO_SHAPES = ["Round", "Square", "Rounded", "Hidden"];

function CvBuilderInner() {
  const searchParams = useSearchParams();
  const previewRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [note, setNote] = useState("");
  const [data, setData] = useState(DEFAULTS);
  const [hydrated, setHydrated] = useState(false);
  const dataRef = useRef(data);
  dataRef.current = data;
  const clearedRef = useRef(false);

  useEffect(() => {
    const param = searchParams.get("template");
    const paramTemplate =
      param && CV_TEMPLATE_NAMES.includes(param) ? param : null;
    const draft = loadDraft(CV_DRAFT_KEY);
    const base = draft
      ? {
          ...DEFAULTS,
          ...draft,
          show: { ...DEFAULTS.show, ...(draft.show || {}) },
        }
      : DEFAULTS;
    if (paramTemplate) {
      setData({ ...base, template: paramTemplate });
      setNote(`Template "${paramTemplate}" selected.`);
    } else if (draft) {
      setData(base);
      setNote("Draft restored from this browser.");
    }
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save: every edit is saved to this browser, so a reload,
  // tab close or browser restart never loses work.
  useEffect(() => {
    if (!hydrated) return;
    clearedRef.current = false;
    const t = setTimeout(() => saveDraft(CV_DRAFT_KEY, data), 300);
    return () => clearTimeout(t);
  }, [data, hydrated]);

  // Flush the latest edit immediately when the page is leaving.
  useEffect(() => {
    if (!hydrated) return;
    const flush = () => {
      if (!clearedRef.current) saveDraft(CV_DRAFT_KEY, dataRef.current);
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
    };
  }, [hydrated]);

  const set = (key, value) => setData((d) => ({ ...d, [key]: value }));
  const setShow = (key, value) =>
    setData((d) => ({ ...d, show: { ...d.show, [key]: value } }));

  function updateList(listKey, index, key, value) {
    setData((d) => ({
      ...d,
      [listKey]: d[listKey].map((item, i) =>
        i === index ? { ...item, [key]: value } : item,
      ),
    }));
  }
  function moveList(listKey, index, dir) {
    setData((d) => {
      const list = [...d[listKey]];
      const j = index + dir;
      if (j < 0 || j >= list.length) return d;
      [list[index], list[j]] = [list[j], list[index]];
      return { ...d, [listKey]: list };
    });
  }
  function removeList(listKey, index) {
    setData((d) => ({
      ...d,
      [listKey]: d[listKey].filter((_, i) => i !== index),
    }));
  }

  async function handlePhoto(file) {
    const url = await readImageFile(file);
    if (url) set("photo", url);
  }

  const [overflowsOnePage, setOverflowsOnePage] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => {
      const el = previewRef.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      let maxBottom = box.bottom;
      el.querySelectorAll("*").forEach((node) => {
        const r = node.getBoundingClientRect();
        if (r.height > 0 && r.bottom > maxBottom) maxBottom = r.bottom;
      });
      setOverflowsOnePage(maxBottom > box.bottom + 6);
    }, 350);
    return () => clearTimeout(t);
  }, [data]);

  async function onDownload() {
    setDownloading(true);
    try {
      await downloadPdf(previewRef.current, "my-cv.pdf", "A4", buildCvTextLines(data));
    } catch {
      setNote("PDF download failed. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <Link
        href="/"
        className="text-sm font-medium text-slate-500 hover:text-brand-500"
      >
        ← Back to Home
      </Link>
      <h1 className="mt-2 font-display text-3xl font-bold text-navy-950">
        CV Builder
      </h1>
      <p className="text-slate-600">
        Build a job-ready CV with 10 templates, 15+ sections and a live preview.
        One line per entry in the list fields.
      </p>
      {note && (
        <p className="mt-2 text-sm font-medium text-emerald-600">{note}</p>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_480px]">
        <div className="builder-scroll space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6.5rem)] lg:overflow-y-auto lg:overscroll-contain">
          {/* ---- Personal info ---- */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name">
              <input
                className={inputCls}
                placeholder="Your full name"
                value={data.name}
                onChange={(e) => set("name", e.target.value)}
              />
            </Field>
            <Field label="Title / Role">
              <input
                className={inputCls}
                placeholder="Your professional title"
                value={data.title}
                onChange={(e) => set("title", e.target.value)}
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                autoComplete="email"
                className={inputCls}
                placeholder="you@example.com"
                value={data.email}
                onChange={(e) => set("email", e.target.value)}
              />
            </Field>
            <Field label="Phone">
              <input
                type="tel"
                autoComplete="tel"
                className={inputCls}
                placeholder="+880 1XXX-XXXXXX"
                value={data.phone}
                onChange={(e) => set("phone", e.target.value)}
              />
            </Field>
            <Field label="Address">
              <input
                className={inputCls}
                placeholder="Your address"
                value={data.address}
                onChange={(e) => set("address", e.target.value)}
              />
            </Field>
            <Field label="GitHub">
              <input
                type="url"
                inputMode="url"
                className={inputCls}
                placeholder="github.com/username"
                value={data.github}
                onChange={(e) => set("github", e.target.value)}
              />
            </Field>
            <Field label="LinkedIn">
              <input
                type="url"
                inputMode="url"
                className={inputCls}
                placeholder="linkedin.com/in/username"
                value={data.linkedin || ""}
                onChange={(e) => set("linkedin", e.target.value)}
              />
            </Field>
            <Field label="Portfolio / Website">
              <input
                type="url"
                inputMode="url"
                className={inputCls}
                placeholder="your-site.com"
                value={data.portfolio}
                onChange={(e) => set("portfolio", e.target.value)}
              />
            </Field>
            <Field label="Date of Birth">
              <input
                type="date"
                className={inputCls}
                value={data.dob}
                onChange={(e) => set("dob", e.target.value)}
              />
            </Field>
            <Field label="Nationality">
              <input
                className={inputCls}
                placeholder="Your nationality"
                value={data.nationality}
                onChange={(e) => set("nationality", e.target.value)}
              />
            </Field>
            <ImageUpload
              label="Photo"
              value={data.photo}
              onChange={handlePhoto}
              onRemove={() => set("photo", null)}
            />
          </div>

          <Field label="Career Objective">
            <textarea
              rows={2}
              className={inputCls}
              placeholder="A short paragraph about your career goal…"
              value={data.objective}
              onChange={(e) => set("objective", e.target.value)}
            />
          </Field>
          <Field label="Professional Summary">
            <textarea
              rows={3}
              className={inputCls}
              placeholder="A short paragraph about your strengths and experience…"
              value={data.summary}
              onChange={(e) => set("summary", e.target.value)}
            />
          </Field>

          {/* ---- Education (repeatable) ---- */}
          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-navy-950">
              Education
            </h2>
            {data.education.map((e, i) => (
              <div
                key={i}
                className="mb-3 grid gap-2 rounded-2xl border border-slate-200 p-3 sm:grid-cols-2"
              >
                <input
                  className={inputCls}
                  placeholder="Degree"
                  value={e.degree}
                  onChange={(ev) =>
                    updateList("education", i, "degree", ev.target.value)
                  }
                />
                <input
                  className={inputCls}
                  placeholder="Institution"
                  value={e.institution}
                  onChange={(ev) =>
                    updateList("education", i, "institution", ev.target.value)
                  }
                />
                <input
                  className={inputCls}
                  placeholder="Year / duration"
                  value={e.year}
                  onChange={(ev) =>
                    updateList("education", i, "year", ev.target.value)
                  }
                />
                <input
                  className={inputCls}
                  placeholder="Result / CGPA"
                  value={e.result}
                  onChange={(ev) =>
                    updateList("education", i, "result", ev.target.value)
                  }
                />
                <div className="flex gap-2 sm:col-span-2">
                  <button
                    type="button"
                    aria-label="Move up"
                    onClick={() => moveList("education", i, -1)}
                    className="rounded-lg border px-2 py-1 text-xs font-semibold"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    onClick={() => moveList("education", i, 1)}
                    className="rounded-lg border px-2 py-1 text-xs font-semibold"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeList("education", i)}
                    className="rounded-lg border border-red-200 px-2 py-1 text-xs font-semibold text-red-500"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                set("education", [
                  ...data.education,
                  { degree: "", institution: "", year: "", result: "" },
                ])
              }
              className="inline-flex items-center gap-1 rounded-full border border-brand-500 px-4 py-2 text-sm font-semibold text-brand-500 hover:bg-orange-50"
            >
              <Plus size={15} /> Add Education
            </button>
          </div>

          {/* ---- Experience (repeatable) ---- */}
          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-navy-950">
              Experience
            </h2>
            {data.experience.map((e, i) => (
              <div
                key={i}
                className="mb-3 grid gap-2 rounded-2xl border border-slate-200 p-3 sm:grid-cols-2"
              >
                <input
                  className={inputCls}
                  placeholder="Role"
                  value={e.role}
                  onChange={(ev) =>
                    updateList("experience", i, "role", ev.target.value)
                  }
                />
                <input
                  className={inputCls}
                  placeholder="Company"
                  value={e.company}
                  onChange={(ev) =>
                    updateList("experience", i, "company", ev.target.value)
                  }
                />
                <input
                  className={inputCls}
                  placeholder="Duration"
                  value={e.duration}
                  onChange={(ev) =>
                    updateList("experience", i, "duration", ev.target.value)
                  }
                />
                <input
                  className={inputCls}
                  placeholder="Short description"
                  value={e.description}
                  onChange={(ev) =>
                    updateList("experience", i, "description", ev.target.value)
                  }
                />
                <div className="flex gap-2 sm:col-span-2">
                  <button
                    type="button"
                    aria-label="Move up"
                    onClick={() => moveList("experience", i, -1)}
                    className="rounded-lg border px-2 py-1 text-xs font-semibold"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    onClick={() => moveList("experience", i, 1)}
                    className="rounded-lg border px-2 py-1 text-xs font-semibold"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeList("experience", i)}
                    className="rounded-lg border border-red-200 px-2 py-1 text-xs font-semibold text-red-500"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                set("experience", [
                  ...data.experience,
                  { role: "", company: "", duration: "", description: "" },
                ])
              }
              className="inline-flex items-center gap-1 rounded-full border border-brand-500 px-4 py-2 text-sm font-semibold text-brand-500 hover:bg-orange-50"
            >
              <Plus size={15} /> Add Experience
            </button>
          </div>

          {/* ---- One-per-line lists ---- */}
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["skills", "Skills", "One skill per line"],
              ["languages", "Languages", "One language per line"],
              [
                "projects",
                "Projects",
                "Project name: short description (one per line)",
              ],
              ["certifications", "Certifications", "One per line"],
              ["awards", "Awards", "One per line"],
              ["hobbies", "Hobbies", "One per line"],
            ].map(([key, label, ph]) => (
              <Field key={key} label={`${label} (one per line)`}>
                <textarea
                  rows={3}
                  className={inputCls}
                  placeholder={ph}
                  value={data[key]}
                  onChange={(e) => set(key, e.target.value)}
                />
              </Field>
            ))}
          </div>
          <Field label="Reference">
            <textarea
              rows={2}
              className={inputCls}
              placeholder="Name, title, organisation, contact"
              value={data.reference}
              onChange={(e) => set("reference", e.target.value)}
            />
          </Field>

          {/* ---- FULL CONTROL ---- */}
          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-navy-950">
              🎨 Full Control
            </h2>
            <div className="space-y-3">
              <Collapsible title="Colours & Background" defaultOpen>
                <Swatches
                  label="Accent Colour"
                  colors={COVER_ACCENTS}
                  value={data.accent}
                  onChange={(v) => set("accent", v)}
                />
                <Swatches
                  label="Background"
                  colors={CV_BG_COLORS}
                  value={data.bgColor}
                  onChange={(v) => set("bgColor", v)}
                />
              </Collapsible>
              <Collapsible title="Typography">
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Font Family">
                    <select
                      className={inputCls}
                      value={data.fontFamily}
                      onChange={(e) => set("fontFamily", e.target.value)}
                    >
                      {CV_FONTS.map((f) => (
                        <option key={f}>{f}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Font Size">
                    <select
                      className={inputCls}
                      value={data.fontSize}
                      onChange={(e) => set("fontSize", e.target.value)}
                    >
                      {FONT_SIZES.map((f) => (
                        <option key={f}>{f}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Line Spacing">
                    <select
                      className={inputCls}
                      value={data.lineSpacing}
                      onChange={(e) => set("lineSpacing", e.target.value)}
                    >
                      {LINE_SPACINGS.map((f) => (
                        <option key={f}>{f}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              </Collapsible>
              <Collapsible title="Photo">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Photo Shape">
                    <select
                      className={inputCls}
                      value={data.photoShape}
                      onChange={(e) => set("photoShape", e.target.value)}
                    >
                      {PHOTO_SHAPES.map((f) => (
                        <option key={f}>{f}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label={`Photo Size (${data.photoSize}px)`}>
                    <input
                      type="range"
                      min="48"
                      max="160"
                      className="w-full accent-orange-600"
                      value={data.photoSize}
                      onChange={(e) => set("photoSize", Number(e.target.value))}
                    />
                  </Field>
                </div>
              </Collapsible>
              <Collapsible title="Show / Hide Sections">
                <div className="grid gap-2 sm:grid-cols-2">
                  {CV_SECTIONS.map((s) => (
                    <Toggle
                      key={s.key}
                      label={s.label}
                      checked={data.show[s.key] !== false}
                      onChange={(v) => setShow(s.key, v)}
                    />
                  ))}
                </div>
              </Collapsible>
            </div>
          </div>

          {/* ---- Templates ---- */}
          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-navy-950">
              Choose Template ({CV_TEMPLATE_NAMES.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {CV_TEMPLATE_NAMES.map((t) => (
                <Pill
                  key={t}
                  active={data.template === t}
                  onClick={() => set("template", t)}
                >
                  {t}
                </Pill>
              ))}
            </div>
          </div>

          {/* ---- Actions ---- */}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onDownload}
              disabled={downloading}
              className="btn-primary"
            >
              <Download size={16} />{" "}
              {downloading ? "Generating…" : "Download PDF (Design)"}
            </button>
            <button
              type="button"
              onClick={() => downloadCvAtsPdf(buildCvTextLines(data))}
              className="btn-secondary"
            >
              <Download size={16} /> Download ATS PDF (Text)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:border-brand-500"
            >
              <Printer size={16} /> Print
            </button>
            <button
              type="button"
              onClick={() => {
                setData(DEFAULTS);
                setNote("Reset to defaults.");
              }}
              className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200"
            >
              <RotateCcw size={16} /> Reset
            </button>
            <button
              type="button"
              onClick={() => {
                saveDraft(CV_DRAFT_KEY, data);
                setNote("Draft saved in this browser.");
              }}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-500 px-5 py-3 text-sm font-semibold text-emerald-600 hover:bg-emerald-50"
            >
              <Save size={16} /> Save Draft
            </button>
            <button
              type="button"
              onClick={() => {
                const d = loadDraft(CV_DRAFT_KEY);
                if (d) {
                  setData({
                    ...DEFAULTS,
                    ...d,
                    show: { ...DEFAULTS.show, ...(d.show || {}) },
                  });
                  setNote("Draft loaded.");
                } else setNote("No saved draft found.");
              }}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:border-brand-500"
            >
              <FolderOpen size={16} /> Load Draft
            </button>
            <button
              type="button"
              onClick={() => {
                clearDraft(CV_DRAFT_KEY);
                clearedRef.current = true;
                setNote(
                  "Saved draft cleared. It will auto-save again when you edit.",
                );
              }}
              className="inline-flex items-center gap-2 rounded-full border border-red-300 px-5 py-3 text-sm font-semibold text-red-500 hover:bg-red-50"
            >
              <Trash2 size={16} /> Clear Draft
            </button>
            <Link
              href="/cgpa"
              className="rounded-full bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200"
            >
              CGPA Calculator →
            </Link>
          </div>
          <p className="text-xs text-slate-500">
            Your work auto-saves in this browser as you type — a reload or
            restart will not delete it. Nothing is sent to a server.
          </p>
        </div>

        <div className="builder-scroll lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6.5rem)] lg:overflow-y-auto lg:overscroll-contain lg:px-2 lg:pb-4">
          <p className="mb-2 text-center text-xs font-bold tracking-widest text-slate-500">
            LIVE PREVIEW — {data.template} · A4
          </p>
          {overflowsOnePage && (
            <p className="mb-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
              ⚠️ Your CV is longer than one page. Nothing will be cut off — the
              design PDF will continue on a second page, and the ATS PDF always
              paginates cleanly. For a one-page CV, shorten the text or choose
              a smaller font size.
            </p>
          )}
          <CvPreview ref={previewRef} data={data} />
          <p className="mt-3 text-center text-xs text-slate-500">
            Design PDF keeps your template and includes a selectable text layer.
            ATS PDF is clean real text that job portals can read.
          </p>
        </div>
      </div>
    </main>
  );
}

export default function CvBuilder() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-7xl px-4 py-8">
          <p className="text-slate-600">Loading CV Builder…</p>
        </main>
      }
    >
      <CvBuilderInner />
    </Suspense>
  );
}
