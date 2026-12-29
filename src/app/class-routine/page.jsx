"use client";

import { Field, inputCls } from "../../components/FormControls.jsx";
import {
  ToolShell,
  FormCard,
  PreviewCard,
  ActionButtons,
  useDraftState,
} from "../../components/StudentToolShell.jsx";
import { downloadRoutinePdf } from "../../lib/textPdf.js";
import { daysUntil } from "../../lib/studentTools.js";
import { Plus, Trash2 } from "lucide-react";

const DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const DEFAULTS = {
  title: "Class Routine",
  subtitle: "",
  slotsText: "8:00–9:30, 9:30–11:00, 11:00–12:30, 12:30–2:00",
  cells: {},
  exams: [{ name: "", date: "" }],
};

export default function ClassRoutinePage() {
  const [data, setData, set] = useDraftState("versityreport-routine-draft-v1", DEFAULTS);
  const slots = data.slotsText.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 6);

  function setCell(day, i, value) {
    setData((d) => ({ ...d, cells: { ...d.cells, [`${day}-${i}`]: value } }));
  }

  const copyText = [
    data.title,
    data.subtitle,
    "",
    ["Day", ...slots].join(" | "),
    ...DAYS.map((day) =>
      [day, ...slots.map((_, i) => data.cells[`${day}-${i}`] || "—")].join(" | "),
    ),
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <ToolShell
      title="Class Routine Maker"
      subtitle="Type your courses into the weekly grid and download a clean landscape routine PDF to print or save on your phone."
    >
      <FormCard>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Routine Title">
            <input className={inputCls} value={data.title} onChange={(e) => set("title", e.target.value)} />
          </Field>
          <Field label="Subtitle (department / section)">
            <input className={inputCls} placeholder="CSE, Section A, Spring 2027" value={data.subtitle} onChange={(e) => set("subtitle", e.target.value)} />
          </Field>
        </div>
        <Field label="Time Slots (comma separated, max 6)">
          <input className={inputCls} value={data.slotsText} onChange={(e) => set("slotsText", e.target.value)} />
        </Field>
        <div className="space-y-4">
          {DAYS.map((day) => (
            <div key={day}>
              <p className="mb-1.5 text-sm font-bold text-navy-950">{day}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {slots.map((slot, i) => (
                  <input
                    key={i}
                    className={inputCls}
                    placeholder={`${slot} — course / room`}
                    value={data.cells[`${day}-${i}`] || ""}
                    onChange={(e) => setCell(day, i, e.target.value)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-navy-950">Exam Countdown</p>
          <div className="space-y-2">
            {(data.exams || []).map((exam, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className={inputCls}
                  placeholder="Exam name (e.g. CSE 301 Final)"
                  value={exam.name}
                  onChange={(e) =>
                    setData((d) => ({ ...d, exams: d.exams.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) }))
                  }
                />
                <input
                  type="date"
                  className={`${inputCls} !w-40 shrink-0`}
                  value={exam.date}
                  onChange={(e) =>
                    setData((d) => ({ ...d, exams: d.exams.map((x, j) => (j === i ? { ...x, date: e.target.value } : x)) }))
                  }
                />
                <button
                  type="button"
                  aria-label="Remove exam"
                  onClick={() => setData((d) => ({ ...d, exams: d.exams.filter((_, j) => j !== i) }))}
                  className="shrink-0 rounded-lg border border-red-300 bg-white px-2.5 text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setData((d) => ({ ...d, exams: [...(d.exams || []), { name: "", date: "" }] }))}
            className="btn-secondary mt-3"
          >
            <Plus size={16} /> Add Exam
          </button>
        </div>
      </FormCard>

      <PreviewCard>
        <p className="text-center font-display text-xl font-bold text-navy-950">{data.title}</p>
        {data.subtitle && <p className="mt-1 text-center text-sm text-slate-500">{data.subtitle}</p>}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-xs">
            <thead>
              <tr>
                <th className="border border-slate-200 bg-navy-950 px-2 py-2 text-left text-white">Day</th>
                {slots.map((s, i) => (
                  <th key={i} className="border border-slate-200 bg-navy-950 px-2 py-2 text-left text-white">
                    {s}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DAYS.map((day) => (
                <tr key={day}>
                  <td className="border border-slate-200 bg-orange-50 px-2 py-2 font-bold text-navy-950">
                    {day}
                  </td>
                  {slots.map((_, i) => (
                    <td key={i} className="border border-slate-200 px-2 py-2 text-slate-700">
                      {data.cells[`${day}-${i}`] || "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(data.exams || []).some((e) => e.name || e.date) && (
          <div className="mt-5 space-y-2">
            <p className="font-display text-lg font-bold text-navy-950">Exam Countdown</p>
            {(data.exams || [])
              .filter((e) => e.name || e.date)
              .map((exam, i) => {
                const days = daysUntil(exam.date);
                return (
                  <div key={i} className="flex items-center justify-between rounded-2xl bg-orange-50 px-4 py-3 text-sm">
                    <span className="font-medium text-slate-800">{exam.name || "Exam"}</span>
                    <span className="font-bold text-brand-600">
                      {days === null ? exam.date : days < 0 ? "Done" : days === 0 ? "Today!" : `${days} day${days === 1 ? "" : "s"} left`}
                    </span>
                  </div>
                );
              })}
          </div>
        )}
        <ActionButtons
          copyText={copyText}
          onDownload={() =>
            downloadRoutinePdf({
              fileName: "class-routine.pdf",
              title: data.title,
              subtitle: data.subtitle,
              days: DAYS,
              slots,
              cells: data.cells,
            })
          }
        />
      </PreviewCard>
    </ToolShell>
  );
}
