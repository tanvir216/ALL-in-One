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
} from "lucide-react";
import CoverPreview from "../../components/cover/CoverPreview.jsx";
import {
  DESIGN_NAMES,
  ACCENT_COLORS,
  BG_COLORS,
  FONT_FAMILIES,
} from "../../components/cover/coverDesigns.js";
import {
  downloadPdf,
  readImageFile,
  saveDraft,
  loadDraft,
  clearDraft,
} from "../../lib/pdf.js";
import { COVER_DRAFT_KEY } from "../../lib/config.js";
import {
  Field,
  Pill,
  Collapsible,
  Toggle,
  Swatches,
  ImageUpload,
  inputCls,
} from "../../components/FormControls.jsx";
import UniversityPreset from "../../components/UniversityPreset.jsx";

const TYPES = [
  "Assignment",
  "Lab Report",
  "Project Report",
  "Presentation",
  "Thesis",
  "Term Paper",
];
const PAGE_SIZES = ["A4", "Letter", "Legal", "A3", "A5"];
const FONT_SIZES = ["Small", "Medium", "Large", "Extra Large"];
const FONT_STYLES = ["Normal", "Italic", "Bold", "Bold Italic"];
const BORDER_STYLES = [
  "None",
  "Thin Line",
  "Thick Line",
  "Double Line",
  "Dashed",
  "Dotted",
  "Shadow Frame",
  "Elegant Corner",
];
const TEXT_ALIGNS = ["Left", "Center", "Right"];
// Box styles, like the sample cover: the topic inside a bordered box and
// Submitted By / Submitted To inside a table box with a coloured header.
const TITLE_BOXES = [
  "None",
  "Simple Box",
  "Double Box",
  "Shaded Box",
  "Rounded Box",
];
const COURSE_STYLES = [
  "One Line",
  "Lines (No Box)",
  "Simple Box",
  "Shaded Box",
  "Rounded Box",
];
const SUBMITTED_BOXES = [
  "None",
  "Table Box",
  "Simple Boxes",
  "Shaded Boxes",
  "Rounded Boxes",
];
const BOX_THEMES = [
  "Classic Black/Green",
  "Accent Colour",
  "Navy",
  "Green",
  "Orange",
  "Purple",
];
// Every item on the cover can be moved Left / Center / Right on its own.
const ALIGN_ITEMS = [
  ["university", "University Name"],
  ["department", "Department"],
  ["logo", "Logo"],
  ["divider", "Divider Line"],
  ["type", "Type (Assignment)"],
  ["title", "Title / Topic"],
  ["course", "Course Info"],
  ["photo", "Photo"],
  ["submittedBy", "Submitted By"],
  ["submittedTo", "Submitted To"],
  ["date", "Date"],
];
const BG_PATTERNS = [
  "Plain White",
  "Subtle Dots",
  "Grid Lines",
  "Diagonal Lines",
  "Paper Texture",
  "Light Gradient",
  "Accent Gradient",
];
const LINE_SPACINGS = ["Tight", "Normal", "Relaxed", "Loose"];
const HEADER_STYLES = ["Normal", "UPPERCASE", "Capitalize", "Small Caps"];
const PAGE_MARGINS = ["Narrow", "Normal", "Wide"];

const DEFAULTS = {
  university: "",
  department: "",
  semester: "",
  courseTitle: "",
  courseCode: "",
  assignmentTitle: "",
  type: "Assignment",
  section: "",
  batch: "",
  studentName: "",
  studentId: "",
  teacherName: "",
  designation: "",
  date: "",
  logo: null,
  photo: null,
  logoSize: 80,
  logoPosition: "Top Center",
  fontFamily: "Times New Roman",
  fontSize: "Medium",
  fontStyle: "Normal",
  accent: "#F97316",
  bgColor: "#ffffff",
  borderStyle: "None",
  textAlign: "Center",
  titleBox: "None",
  courseStyle: "One Line",
  submittedBox: "None",
  boxTheme: "Classic Black/Green",
  align: {
    university: "Center",
    department: "Center",
    logo: "Center",
    divider: "Center",
    type: "Center",
    title: "Center",
    course: "Center",
    photo: "Center",
    submittedBy: "Center",
    submittedTo: "Center",
    date: "Center",
  },
  bgPattern: "Plain White",
  lineSpacing: "Normal",
  headerStyle: "Normal",
  watermark: "",
  design: "Classic",
  pageSize: "A4",
  pageMargin: "Normal",
  show: {
    logo: true,
    photo: true,
    date: true,
    department: true,
    semester: true,
    dividers: true,
  },
};

// Old drafts only had one global Text Align and a Logo Position.
// Turn those into per-item alignment so nothing moves after the update.
function normalizeCoverData(draft) {
  if (!draft) return DEFAULTS;
  const baseAlign = TEXT_ALIGNS.includes(draft.textAlign)
    ? draft.textAlign
    : "Center";
  const logoAlign =
    draft.logoPosition === "Top Left"
      ? "Left"
      : draft.logoPosition === "Top Right"
        ? "Right"
        : "Center";
  const inheritedAlign = Object.fromEntries(
    ALIGN_ITEMS.map(([key]) => [key, key === "logo" ? logoAlign : baseAlign]),
  );
  return {
    ...DEFAULTS,
    ...draft,
    show: { ...DEFAULTS.show, ...(draft.show || {}) },
    align: { ...inheritedAlign, ...(draft.align || {}) },
  };
}

function CoverBuilderInner() {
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
    const param = searchParams.get("design");
    const paramDesign = param && DESIGN_NAMES.includes(param) ? param : null;
    const draft = loadDraft(COVER_DRAFT_KEY);
    const base = normalizeCoverData(draft);
    if (paramDesign) {
      setData({ ...base, design: paramDesign });
      setNote(`Design "${paramDesign}" selected.`);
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
    const t = setTimeout(() => saveDraft(COVER_DRAFT_KEY, data), 300);
    return () => clearTimeout(t);
  }, [data, hydrated]);

  // Flush the latest edit immediately when the page is leaving.
  useEffect(() => {
    if (!hydrated) return;
    const flush = () => {
      if (!clearedRef.current) saveDraft(COVER_DRAFT_KEY, dataRef.current);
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
  const setAlign = (key, value) =>
    setData((d) => ({ ...d, align: { ...d.align, [key]: value } }));
  const setAllAlign = (value) =>
    setData((d) => ({
      ...d,
      textAlign: value,
      align: Object.fromEntries(ALIGN_ITEMS.map(([key]) => [key, value])),
    }));
  // One click to the sample style: topic in a box, course info in lines
  // on the left, and Submitted By / To in a table box with a green header.
  const applySampleBoxStyle = () =>
    setData((d) => ({
      ...d,
      titleBox: "Simple Box",
      courseStyle: "Lines (No Box)",
      submittedBox: "Table Box",
      boxTheme: "Classic Black/Green",
      align: {
        ...Object.fromEntries(ALIGN_ITEMS.map(([key]) => [key, "Center"])),
        course: "Left",
        submittedBy: "Left",
        submittedTo: "Left",
        date: "Left",
      },
    }));
  const removeAllBoxes = () =>
    setData((d) => ({
      ...d,
      titleBox: "None",
      courseStyle: "One Line",
      submittedBox: "None",
    }));

  async function handleFile(key, file) {
    const url = await readImageFile(file);
    if (url) set(key, url);
  }

  async function onDownload() {
    setDownloading(true);
    try {
      await downloadPdf(previewRef.current, "cover-page.pdf", data.pageSize);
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
        Cover Page Builder
      </h1>
      <p className="text-slate-600">
        Create professional cover pages for your assignments and lab reports —
        24 designs, full control, instant PDF.
      </p>
      {note && (
        <p className="mt-2 text-sm font-medium text-emerald-600">{note}</p>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_480px]">
        <div className="builder-scroll space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6.5rem)] lg:overflow-y-auto lg:overscroll-contain">
          {/* ---- Details ---- */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Submission Date">
              <input
                type="date"
                className={inputCls}
                value={data.date}
                onChange={(e) => set("date", e.target.value)}
              />
            </Field>
            <ImageUpload
              label="University Logo"
              value={data.logo}
              onChange={(file) => handleFile("logo", file)}
              onRemove={() => set("logo", null)}
            />
            <UniversityPreset
              value={data.university}
              onPick={(u) => u && set("university", u.name)}
            />
            <Field label="University Name">
              <input
                className={inputCls}
                placeholder="Your university name"
                value={data.university}
                onChange={(e) => set("university", e.target.value)}
              />
            </Field>
            <Field label="Department">
              <input
                className={inputCls}
                placeholder="Your department"
                value={data.department}
                onChange={(e) => set("department", e.target.value)}
              />
            </Field>
            <Field label="Semester">
              <input
                className={inputCls}
                placeholder="e.g. Fall 2025"
                value={data.semester}
                onChange={(e) => set("semester", e.target.value)}
              />
            </Field>
            <Field label="Course Title">
              <input
                className={inputCls}
                placeholder="Your course title"
                value={data.courseTitle}
                onChange={(e) => set("courseTitle", e.target.value)}
              />
            </Field>
            <Field label="Course Code">
              <input
                className={inputCls}
                placeholder="e.g. CSE-101"
                value={data.courseCode}
                onChange={(e) => set("courseCode", e.target.value)}
              />
            </Field>
            <Field label="Assignment Title">
              <input
                className={inputCls}
                placeholder="Your assignment title"
                value={data.assignmentTitle}
                onChange={(e) => set("assignmentTitle", e.target.value)}
              />
            </Field>
            <Field label="Type">
              <select
                className={inputCls}
                value={data.type}
                onChange={(e) => set("type", e.target.value)}
              >
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Section">
              <input
                className={inputCls}
                placeholder="e.g. A"
                value={data.section}
                onChange={(e) => set("section", e.target.value)}
              />
            </Field>
            <Field label="Batch">
              <input
                className={inputCls}
                placeholder="e.g. 30"
                value={data.batch}
                onChange={(e) => set("batch", e.target.value)}
              />
            </Field>
            <Field label="Student Name">
              <input
                className={inputCls}
                placeholder="Your full name"
                value={data.studentName}
                onChange={(e) => set("studentName", e.target.value)}
              />
            </Field>
            <Field label="Student ID">
              <input
                className={inputCls}
                placeholder="e.g. 221-15-1234"
                value={data.studentId}
                onChange={(e) => set("studentId", e.target.value)}
              />
            </Field>
            <Field label="Teacher Name">
              <input
                className={inputCls}
                placeholder="Teacher's name"
                value={data.teacherName}
                onChange={(e) => set("teacherName", e.target.value)}
              />
            </Field>
            <Field label="Designation">
              <input
                className={inputCls}
                placeholder="Professor / Lecturer"
                value={data.designation}
                onChange={(e) => set("designation", e.target.value)}
              />
            </Field>
            <ImageUpload
              label="Upload Photo"
              value={data.photo}
              onChange={(file) => handleFile("photo", file)}
              onRemove={() => set("photo", null)}
            />
            <Field label={`Logo Size (${data.logoSize}px)`}>
              <input
                type="range"
                min="16"
                max="120"
                className="w-full accent-orange-600"
                value={data.logoSize}
                onChange={(e) => set("logoSize", Number(e.target.value))}
              />
            </Field>
          </div>

          {/* ---- FULL CONTROL (grouped, collapsible) ---- */}
          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-navy-950">
              🎨 Full Control
            </h2>
            <div className="space-y-3">
              <Collapsible title="Box & Item Alignment" defaultOpen>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={applySampleBoxStyle}
                    className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                  >
                    Sample Box Style (Topic Box + Table Box)
                  </button>
                  <button
                    type="button"
                    onClick={removeAllBoxes}
                    className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-brand-500"
                  >
                    Remove All Boxes
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Title / Topic Box">
                    <select
                      className={inputCls}
                      value={data.titleBox}
                      onChange={(e) => set("titleBox", e.target.value)}
                    >
                      {TITLE_BOXES.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Course Info Style">
                    <select
                      className={inputCls}
                      value={data.courseStyle}
                      onChange={(e) => set("courseStyle", e.target.value)}
                    >
                      {COURSE_STYLES.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Submitted By / To Box">
                    <select
                      className={inputCls}
                      value={data.submittedBox}
                      onChange={(e) => set("submittedBox", e.target.value)}
                    >
                      {SUBMITTED_BOXES.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Box Colour">
                    <select
                      className={inputCls}
                      value={data.boxTheme}
                      onChange={(e) => set("boxTheme", e.target.value)}
                    >
                      {BOX_THEMES.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </Field>
                </div>
                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Move Any Item — Left / Center / Right
                  </p>
                  <div className="mb-3 flex flex-wrap gap-2">
                    {TEXT_ALIGNS.map((a) => (
                      <Pill
                        key={a}
                        active={false}
                        onClick={() => setAllAlign(a)}
                      >
                        All Items {a}
                      </Pill>
                    ))}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {ALIGN_ITEMS.map(([key, label]) => (
                      <Field key={key} label={label}>
                        <select
                          className={inputCls}
                          value={data.align?.[key] || "Center"}
                          onChange={(e) => setAlign(key, e.target.value)}
                        >
                          {TEXT_ALIGNS.map((a) => (
                            <option key={a}>{a}</option>
                          ))}
                        </select>
                      </Field>
                    ))}
                  </div>
                </div>
              </Collapsible>

              <Collapsible title="Colours">
                <Swatches
                  label="Accent Colour"
                  colors={ACCENT_COLORS}
                  value={data.accent}
                  onChange={(v) => set("accent", v)}
                />
                <Swatches
                  label="Background Colour"
                  colors={BG_COLORS}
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
                      {FONT_FAMILIES.map((f) => (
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
                  <Field label="Font Style">
                    <select
                      className={inputCls}
                      value={data.fontStyle}
                      onChange={(e) => set("fontStyle", e.target.value)}
                    >
                      {FONT_STYLES.map((f) => (
                        <option key={f}>{f}</option>
                      ))}
                    </select>
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Line Spacing">
                    <select
                      className={inputCls}
                      value={data.lineSpacing}
                      onChange={(e) => set("lineSpacing", e.target.value)}
                    >
                      {LINE_SPACINGS.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Header Style">
                    <select
                      className={inputCls}
                      value={data.headerStyle}
                      onChange={(e) => set("headerStyle", e.target.value)}
                    >
                      {HEADER_STYLES.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              </Collapsible>

              <Collapsible title="Borders, Background & Layout">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Border Style">
                    <select
                      className={inputCls}
                      value={data.borderStyle}
                      onChange={(e) => set("borderStyle", e.target.value)}
                    >
                      {BORDER_STYLES.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Background Pattern">
                    <select
                      className={inputCls}
                      value={data.bgPattern}
                      onChange={(e) => set("bgPattern", e.target.value)}
                    >
                      {BG_PATTERNS.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Page Margin">
                    <select
                      className={inputCls}
                      value={data.pageMargin}
                      onChange={(e) => set("pageMargin", e.target.value)}
                    >
                      {PAGE_MARGINS.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Watermark">
                    <input
                      className={inputCls}
                      placeholder="e.g. CONFIDENTIAL"
                      value={data.watermark}
                      onChange={(e) => set("watermark", e.target.value)}
                    />
                  </Field>
                </div>
              </Collapsible>

              <Collapsible title="Show / Hide Sections">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Toggle
                    label="University logo"
                    checked={data.show.logo}
                    onChange={(v) => setShow("logo", v)}
                  />
                  <Toggle
                    label="Student photo"
                    checked={data.show.photo}
                    onChange={(v) => setShow("photo", v)}
                  />
                  <Toggle
                    label="Submission date"
                    checked={data.show.date}
                    onChange={(v) => setShow("date", v)}
                  />
                  <Toggle
                    label="Department"
                    checked={data.show.department}
                    onChange={(v) => setShow("department", v)}
                  />
                  <Toggle
                    label="Semester"
                    checked={data.show.semester}
                    onChange={(v) => setShow("semester", v)}
                  />
                  <Toggle
                    label="Divider lines"
                    checked={data.show.dividers}
                    onChange={(v) => setShow("dividers", v)}
                  />
                </div>
              </Collapsible>
            </div>
          </div>

          {/* ---- Designs + page size ---- */}
          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-navy-950">
              Choose Design ({DESIGN_NAMES.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {DESIGN_NAMES.map((d) => (
                <Pill
                  key={d}
                  active={data.design === d}
                  onClick={() => set("design", d)}
                >
                  {d}
                </Pill>
              ))}
            </div>
            <h2 className="mb-3 mt-5 text-sm font-bold uppercase tracking-wider text-navy-950">
              Page Size
            </h2>
            <div className="flex flex-wrap gap-2">
              {PAGE_SIZES.map((p) => (
                <Pill
                  key={p}
                  active={data.pageSize === p}
                  onClick={() => set("pageSize", p)}
                >
                  {p}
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
              {downloading ? "Generating…" : "Download PDF"}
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
                saveDraft(COVER_DRAFT_KEY, data);
                setNote("Draft saved in this browser.");
              }}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-500 px-5 py-3 text-sm font-semibold text-emerald-600 hover:bg-emerald-50"
            >
              <Save size={16} /> Save Draft
            </button>
            <button
              type="button"
              onClick={() => {
                const d = loadDraft(COVER_DRAFT_KEY);
                if (d) {
                  setData(normalizeCoverData(d));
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
                clearDraft(COVER_DRAFT_KEY);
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
              href="/cv"
              className="rounded-full bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200"
            >
              CV Builder →
            </Link>
          </div>
          <p className="text-xs text-slate-500">
            Your work auto-saves in this browser as you type — a reload or
            restart will not delete it. Nothing is sent to a server.
          </p>
        </div>

        {/* ============ LIVE PREVIEW ============ */}
        <div className="builder-scroll lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6.5rem)] lg:overflow-y-auto lg:overscroll-contain lg:px-2 lg:pb-4">
          <p className="mb-2 text-center text-xs font-bold tracking-widest text-slate-500">
            LIVE PREVIEW — {data.design} · {data.pageSize}
          </p>
          <CoverPreview ref={previewRef} data={data} />
        </div>
      </div>
    </main>
  );
}

// useSearchParams needs a Suspense boundary in the App Router —
// the wrapper below is what Next.js requires for a static build.
export default function CoverBuilder() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-7xl px-4 py-8">
          <p className="text-slate-600">Loading Cover Page Builder…</p>
        </main>
      }
    >
      <CoverBuilderInner />
    </Suspense>
  );
}
