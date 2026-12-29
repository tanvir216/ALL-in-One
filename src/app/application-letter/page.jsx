"use client";

import { Field, Pill, inputCls } from "../../components/FormControls.jsx";
import UniversityPreset from "../../components/UniversityPreset.jsx";
import {
  ToolShell,
  FormCard,
  PreviewCard,
  ActionButtons,
  useDraftState,
} from "../../components/StudentToolShell.jsx";
import {
  APPLICATION_TYPES,
  APPLICATION_TYPES_BN,
  buildApplicationLetter,
  buildApplicationLetterBn,
} from "../../lib/studentTools.js";
import { downloadPdf } from "../../lib/pdf.js";
import { useRef } from "react";
import { downloadTextPdf } from "../../lib/textPdf.js";

const DEFAULTS = {
  type: "leave",
  date: "",
  recipientTitle: "The Head of the Department",
  university: "",
  department: "",
  course: "",
  subject: "",
  reason: "",
  fromDate: "",
  toDate: "",
  studentName: "",
  studentId: "",
  section: "",
  lang: "en",
};

export default function ApplicationLetterPage() {
  const [data, , set] = useDraftState("versityreport-application-draft-v1", DEFAULTS);
  const previewRef = useRef(null);
  const isBn = data.lang === "bn";
  const letter = isBn ? buildApplicationLetterBn(data) : buildApplicationLetter(data);

  return (
    <ToolShell
      title="Application Letter Builder"
      subtitle="Leave, late submission, exam recheck or a custom application — fill in the form, preview updates live, download a clean PDF."
    >
      <FormCard>
        <Field label="Letter Language / চিঠির ভাষা">
          <div className="flex gap-2">
            <Pill active={!isBn} onClick={() => set("lang", "en")}>English</Pill>
            <Pill active={isBn} onClick={() => set("lang", "bn")}>বাংলা</Pill>
          </div>
        </Field>
        <Field label="Application Type">
          <div className="flex flex-wrap gap-2">
            {APPLICATION_TYPES.map((t) => (
              <Pill key={t.id} active={data.type === t.id} onClick={() => set("type", t.id)}>
                {isBn ? APPLICATION_TYPES_BN[t.id] || t.label : t.label}
              </Pill>
            ))}
          </div>
        </Field>
        <UniversityPreset
          value={data.university}
          onPick={(u) => u && set("university", u.name)}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date">
            <input className={inputCls} placeholder="30 December 2026" value={data.date} onChange={(e) => set("date", e.target.value)} />
          </Field>
          <Field label="Recipient">
            <input className={inputCls} value={data.recipientTitle} onChange={(e) => set("recipientTitle", e.target.value)} />
          </Field>
          <Field label="University">
            <input className={inputCls} placeholder="Your university" value={data.university} onChange={(e) => set("university", e.target.value)} />
          </Field>
          <Field label="Department">
            <input className={inputCls} placeholder="Computer Science and Engineering" value={data.department} onChange={(e) => set("department", e.target.value)} />
          </Field>
          <Field label="Course (if any)">
            <input className={inputCls} placeholder="CSE 301 — Database Systems" value={data.course} onChange={(e) => set("course", e.target.value)} />
          </Field>
          <Field label="Subject (optional)">
            <input className={inputCls} placeholder="Leave empty for the standard subject" value={data.subject} onChange={(e) => set("subject", e.target.value)} />
          </Field>
          {data.type === "leave" && (
            <>
              <Field label="Leave From">
                <input className={inputCls} placeholder="28 December 2026" value={data.fromDate} onChange={(e) => set("fromDate", e.target.value)} />
              </Field>
              <Field label="Leave To">
                <input className={inputCls} placeholder="30 December 2026" value={data.toDate} onChange={(e) => set("toDate", e.target.value)} />
              </Field>
            </>
          )}
        </div>
        <Field label={data.type === "custom" ? "Your Application Body" : "Reason"}>
          <textarea
            className={inputCls}
            rows={4}
            placeholder={
              data.type === "custom"
                ? "Write the full body of your application…"
                : "e.g. I was suffering from fever and the doctor advised complete rest"
            }
            value={data.reason}
            onChange={(e) => set("reason", e.target.value)}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Your Name">
            <input className={inputCls} value={data.studentName} onChange={(e) => set("studentName", e.target.value)} />
          </Field>
          <Field label="Student ID">
            <input className={inputCls} value={data.studentId} onChange={(e) => set("studentId", e.target.value)} />
          </Field>
          <Field label="Section">
            <input className={inputCls} value={data.section} onChange={(e) => set("section", e.target.value)} />
          </Field>
        </div>
      </FormCard>

      <PreviewCard>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Preview</p>
        <pre ref={previewRef} className="mt-3 whitespace-pre-wrap break-words bg-white p-2 font-display text-[15px] leading-relaxed text-slate-800">
          {letter}
        </pre>
        <ActionButtons
          copyText={letter}
          onDownload={() =>
            isBn
              ? downloadPdf(previewRef.current, "application-letter-bn.pdf", "A4")
              : downloadTextPdf({
                  fileName: "application-letter.pdf",
                  sections: [{ lines: letter.split("\n") }],
                })
          }
        />
        {isBn && (
          <p className="mt-3 text-xs text-slate-400">
            বাংলা PDF ছবি আকারে তৈরি হয় যাতে যুক্তাক্ষর ঠিক থাকে; লেখা কপি করলে আসল বাংলা লেখাই পাবেন।
          </p>
        )}
      </PreviewCard>
    </ToolShell>
  );
}
