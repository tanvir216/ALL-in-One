"use client";

import { Plus, Trash2 } from "lucide-react";
import { Field, ImageUpload, inputCls } from "../../components/FormControls.jsx";
import UniversityPreset from "../../components/UniversityPreset.jsx";
import {
  ToolShell,
  FormCard,
  PreviewCard,
  ActionButtons,
  useDraftState,
} from "../../components/StudentToolShell.jsx";
import { downloadTextPdf } from "../../lib/textPdf.js";
import { readImageFile } from "../../lib/pdf.js";

const DEFAULTS = {
  university: "",
  city: "",
  department: "",
  courseTitle: "",
  courseCode: "",
  experimentTitle: "",
  experimentNo: "",
  studentName: "",
  studentId: "",
  section: "",
  teacherName: "",
  date: "",
  logo: null,
  indexItems: [
    { exp: "1", title: "Introduction", page: "1", date: "", signature: "" },
    { exp: "2", title: "Theory", page: "2", date: "", signature: "" },
    { exp: "3", title: "Apparatus / Tools", page: "3", date: "", signature: "" },
    { exp: "4", title: "Procedure", page: "4", date: "", signature: "" },
    { exp: "5", title: "Result and Discussion", page: "5", date: "", signature: "" },
    { exp: "6", title: "Conclusion", page: "6", date: "", signature: "" },
  ],
};

export default function LabReportPage() {
  const [data, setData, set] = useDraftState("versityreport-lab-draft-v1", DEFAULTS);

  function updateItem(i, field, value) {
    setData((d) => ({
      ...d,
      indexItems: d.indexItems.map((it, j) => (j === i ? { ...it, [field]: value } : it)),
    }));
  }

  const coverLines = [
    data.university || "Your University",
    data.city,
    data.department ? `Department of ${data.department}` : "",
    "",
    "LAB REPORT",
    data.experimentNo ? `Experiment No: ${data.experimentNo}` : "",
    data.experimentTitle || "Experiment Title",
    "",
    data.courseTitle ? `Course: ${data.courseTitle}` : "",
    data.courseCode ? `Course Code: ${data.courseCode}` : "",
    "",
    "Submitted By",
    data.studentName || "Your Name",
    data.studentId ? `Student ID: ${data.studentId}` : "",
    data.section ? `Section: ${data.section}` : "",
    "",
    "Submitted To",
    data.teacherName || "Teacher Name",
    data.date ? `Date of Submission: ${data.date}` : "",
  ].filter((l, i, a) => l !== "" || a[i - 1] !== "");

  const indexRows = data.indexItems.filter((it) => it.title.trim());
  const indexLines = indexRows.map(
    (it, i) =>
      `${it.exp || i + 1}.  ${it.title}${it.page ? `  —  Page ${it.page}` : ""}${it.date ? `  —  ${it.date}` : ""}${it.signature ? `  —  Signature: ${it.signature}` : ""}`,
  );

  return (
    <ToolShell
      title="Lab Report Builder"
      subtitle="A clean lab report cover page plus an index / table of contents page, in one PDF."
    >
      <FormCard>
        <UniversityPreset
          value={data.university}
          onPick={(u) => {
            if (!u) return;
            set("university", u.name);
            set("city", u.city);
          }}
        />
        <ImageUpload
          label="University Logo (your own upload)"
          value={data.logo}
          onChange={async (file) => {
            const url = await readImageFile(file);
            if (url) set("logo", url);
          }}
          onRemove={() => set("logo", null)}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="University">
            <input className={inputCls} value={data.university} onChange={(e) => set("university", e.target.value)} />
          </Field>
          <Field label="Department">
            <input className={inputCls} value={data.department} onChange={(e) => set("department", e.target.value)} />
          </Field>
          <Field label="Course Title">
            <input className={inputCls} value={data.courseTitle} onChange={(e) => set("courseTitle", e.target.value)} />
          </Field>
          <Field label="Course Code">
            <input className={inputCls} value={data.courseCode} onChange={(e) => set("courseCode", e.target.value)} />
          </Field>
          <Field label="Experiment No">
            <input className={inputCls} value={data.experimentNo} onChange={(e) => set("experimentNo", e.target.value)} />
          </Field>
          <Field label="Experiment Title">
            <input className={inputCls} value={data.experimentTitle} onChange={(e) => set("experimentTitle", e.target.value)} />
          </Field>
          <Field label="Your Name">
            <input className={inputCls} value={data.studentName} onChange={(e) => set("studentName", e.target.value)} />
          </Field>
          <Field label="Student ID">
            <input className={inputCls} value={data.studentId} onChange={(e) => set("studentId", e.target.value)} />
          </Field>
          <Field label="Section">
            <input className={inputCls} value={data.section} onChange={(e) => set("section", e.target.value)} />
          </Field>
          <Field label="Teacher Name">
            <input className={inputCls} value={data.teacherName} onChange={(e) => set("teacherName", e.target.value)} />
          </Field>
          <Field label="Date of Submission">
            <input className={inputCls} placeholder="30 December 2026" value={data.date} onChange={(e) => set("date", e.target.value)} />
          </Field>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-navy-950">Index / Table of Contents</p>
          <div className="space-y-2">
            {data.indexItems.map((it, i) => (
              <div key={i} className="flex flex-wrap gap-2">
                <input
                  className={`${inputCls} !w-16 shrink-0`}
                  placeholder="Exp. No"
                  value={it.exp || ""}
                  onChange={(e) => updateItem(i, "exp", e.target.value)}
                />
                <input
                  className={`${inputCls} min-w-[140px] flex-1`}
                  placeholder="Experiment / chapter title"
                  value={it.title}
                  onChange={(e) => updateItem(i, "title", e.target.value)}
                />
                <input
                  className={`${inputCls} !w-20 shrink-0`}
                  placeholder="Page"
                  value={it.page}
                  onChange={(e) => updateItem(i, "page", e.target.value)}
                />
                <input
                  className={`${inputCls} !w-32 shrink-0`}
                  placeholder="Date"
                  value={it.date || ""}
                  onChange={(e) => updateItem(i, "date", e.target.value)}
                />
                <input
                  className={`${inputCls} !w-32 shrink-0`}
                  placeholder="Signature"
                  value={it.signature || ""}
                  onChange={(e) => updateItem(i, "signature", e.target.value)}
                />
                <button
                  type="button"
                  aria-label="Remove index item"
                  onClick={() => setData((d) => ({ ...d, indexItems: d.indexItems.filter((_, j) => j !== i) }))}
                  className="shrink-0 rounded-lg border border-red-300 bg-white px-2.5 text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setData((d) => ({ ...d, indexItems: [...d.indexItems, { exp: "", title: "", page: "", date: "", signature: "" }] }))}
            className="btn-secondary mt-3"
          >
            <Plus size={16} /> Add Chapter
          </button>
        </div>
      </FormCard>

      <PreviewCard>
        {data.logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={data.logo} alt="" className="mx-auto mb-4 h-20 w-20 object-contain" />
        )}
        <div className="text-center">
          {coverLines.map((l, i) =>
            l === "" ? (
              <div key={i} className="h-3" />
            ) : (
              <p
                key={i}
                className={
                  l === "LAB REPORT"
                    ? "text-xl font-bold tracking-widest text-brand-500"
                    : i === 0
                      ? "font-display text-lg font-bold text-navy-950"
                      : "text-sm text-slate-700"
                }
              >
                {l}
              </p>
            ),
          )}
        </div>
        <hr className="my-6 border-slate-200" />
        <p className="font-display text-lg font-bold text-navy-950">Index</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-xs">
            <thead>
              <tr>
                {["Exp. No", "Experiment / Chapter", "Page", "Date", "Signature"].map((h) => (
                  <th key={h} className="border border-slate-200 bg-navy-950 px-2 py-2 text-left text-white">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {indexRows.map((it, i) => (
                <tr key={i}>
                  <td className="border border-slate-200 px-2 py-2">{it.exp || i + 1}</td>
                  <td className="border border-slate-200 px-2 py-2">{it.title}</td>
                  <td className="border border-slate-200 px-2 py-2">{it.page || "—"}</td>
                  <td className="border border-slate-200 px-2 py-2">{it.date || "—"}</td>
                  <td className="border border-slate-200 px-2 py-2">{it.signature || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ActionButtons
          copyText={[...coverLines, "", "Index", ...indexLines].join("\n")}
          onDownload={() =>
            downloadTextPdf({
              fileName: "lab-report.pdf",
              sections: [
                { lines: coverLines },
                { heading: "Index", lines: indexLines },
              ],
            })
          }
        />
        <p className="mt-3 text-xs text-slate-400">
          The downloaded PDF is real text (selectable). Your uploaded logo shows in the preview;
          for a logo inside the PDF, use the Cover Page Builder.
        </p>
      </PreviewCard>
    </ToolShell>
  );
}
