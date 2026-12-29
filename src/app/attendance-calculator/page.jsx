"use client";

import { Field, inputCls } from "../../components/FormControls.jsx";
import {
  ToolShell,
  FormCard,
  PreviewCard,
  ActionButtons,
  useDraftState,
} from "../../components/StudentToolShell.jsx";
import { attendanceResult } from "../../lib/studentTools.js";
import { downloadTextPdf } from "../../lib/textPdf.js";

const DEFAULTS = { attended: "", total: "", remaining: "", required: "75" };

export default function AttendanceCalculatorPage() {
  const [data, , set] = useDraftState("versityreport-attendance-draft-v1", DEFAULTS);
  const r = attendanceResult(data);
  const hasInput = Number(data.total) > 0;
  const summary = hasInput
    ? [
        `Current attendance: ${r.percent.toFixed(1)}% (${data.attended || 0} of ${data.total} classes)`,
        `Required: ${data.required || 75}%`,
        Number(data.remaining) > 0
          ? r.impossible
            ? `Even attending all ${data.remaining} remaining classes will not reach ${data.required || 75}%. Talk to your teacher as soon as possible.`
            : `You must attend at least ${r.mustAttend} of the remaining ${data.remaining} classes. You can miss ${r.canMiss}.`
          : r.percent >= (Number(data.required) || 75)
            ? "You are at or above the required attendance. Keep it up!"
            : `You need to attend the next ${r.attendStreak} classes in a row to reach ${data.required || 75}%.`,
      ]
    : [];

  return (
    <ToolShell
      title="Attendance Calculator"
      subtitle="See your current attendance percentage, how many of the remaining classes you must attend, and how many you can safely miss."
    >
      <FormCard>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Classes Attended">
            <input type="number" min="0" className={inputCls} placeholder="e.g. 18" value={data.attended} onChange={(e) => set("attended", e.target.value)} />
          </Field>
          <Field label="Classes Held So Far">
            <input type="number" min="0" className={inputCls} placeholder="e.g. 24" value={data.total} onChange={(e) => set("total", e.target.value)} />
          </Field>
          <Field label="Classes Remaining">
            <input type="number" min="0" className={inputCls} placeholder="e.g. 12" value={data.remaining} onChange={(e) => set("remaining", e.target.value)} />
          </Field>
          <Field label="Required Attendance %">
            <input type="number" min="1" max="100" className={inputCls} value={data.required} onChange={(e) => set("required", e.target.value)} />
          </Field>
        </div>
        <p className="text-xs text-slate-400">
          Most universities require 75%. Change it if your university requires a different percentage.
        </p>
      </FormCard>

      <PreviewCard>
        {hasInput ? (
          <>
            <p className="text-center text-xs font-bold uppercase tracking-wider text-slate-400">
              Your Attendance
            </p>
            <p
              className={`mt-2 text-center text-5xl font-bold ${
                r.percent >= (Number(data.required) || 75) ? "text-emerald-500" : "text-red-500"
              }`}
            >
              {r.percent.toFixed(1)}%
            </p>
            <div className="mx-auto mt-4 h-3 max-w-sm overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${r.percent >= (Number(data.required) || 75) ? "bg-emerald-500" : "bg-red-400"}`}
                style={{ width: `${Math.min(100, r.percent)}%` }}
              />
            </div>
            <div className="mt-5 space-y-2 text-sm text-slate-700">
              {summary.slice(1).map((l, i) => (
                <p key={i}>{l}</p>
              ))}
            </div>
            <ActionButtons
              copyText={summary.join("\n")}
              onDownload={() =>
                downloadTextPdf({
                  fileName: "attendance-report.pdf",
                  title: "Attendance Report",
                  sections: [{ lines: summary }],
                })
              }
            />
          </>
        ) : (
          <p className="text-sm text-slate-500">
            Enter how many classes you attended and how many were held — your result appears here instantly.
          </p>
        )}
      </PreviewCard>
    </ToolShell>
  );
}
