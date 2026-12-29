"use client";

import { Field, Pill, inputCls } from "../../components/FormControls.jsx";
import {
  ToolShell,
  FormCard,
  PreviewCard,
  ActionButtons,
  useDraftState,
} from "../../components/StudentToolShell.jsx";
import { GRADE_TARGETS, gradeNeeded } from "../../lib/studentTools.js";
import { downloadTextPdf } from "../../lib/textPdf.js";

const DEFAULTS = { currentMarks: "", currentWeight: "60", targetPercent: "80", mid: "", quiz: "", attendance: "", assignment: "" };

export default function GradeCalculatorPage() {
  const [data, , set] = useDraftState("versityreport-grade-draft-v1", DEFAULTS);
  const componentMarks =
    (Number(data.mid) || 0) + (Number(data.quiz) || 0) +
    (Number(data.attendance) || 0) + (Number(data.assignment) || 0);
  const effectiveMarks =
    data.currentMarks !== "" ? data.currentMarks : componentMarks ? String(componentMarks) : "";
  const r = gradeNeeded({ ...data, currentMarks: effectiveMarks });
  const hasInput = effectiveMarks !== "" && Number(data.currentWeight) > 0;
  const targetGrade =
    GRADE_TARGETS.find((g) => String(g.percent) === String(data.targetPercent))?.grade || "";
  const summary = hasInput
    ? [
        `Marks so far: ${effectiveMarks} out of ${data.currentWeight} (mid ${data.mid || 0} + quiz ${data.quiz || 0} + attendance ${data.attendance || 0} + assignment ${data.assignment || 0})`,
        `Target: ${data.targetPercent}%${targetGrade ? ` (${targetGrade})` : ""}`,
        r.alreadySecured
          ? "You have already secured your target. Well done!"
          : r.impossible
            ? `This target is no longer reachable — you would need ${r.neededMarks.toFixed(1)} marks but only ${r.remainingWeight} remain. Aim for the next grade below.`
            : `You need ${r.neededMarks.toFixed(1)} marks out of the remaining ${r.remainingWeight} — that is ${r.neededPercent.toFixed(1)}% in the final part.`,
      ]
    : [];

  return (
    <ToolShell
      title="Grade Needed Calculator"
      subtitle="Know exactly how many marks you need in the final exam to reach your target grade."
    >
      <FormCard>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Marks Obtained So Far">
            <input type="number" min="0" className={inputCls} placeholder="e.g. 42" value={data.currentMarks} onChange={(e) => set("currentMarks", e.target.value)} />
          </Field>
          <Field label="Weight Completed (out of 100)">
            <input type="number" min="1" max="99" className={inputCls} placeholder="e.g. 60" value={data.currentWeight} onChange={(e) => set("currentWeight", e.target.value)} />
          </Field>
        </div>
        <p className="text-xs text-slate-400">
          Example: midterm 30 + quiz/assignment 30 = 60 completed, final exam = remaining 40.
          Or fill the parts below and leave &quot;Marks Obtained So Far&quot; empty.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Midterm Marks">
            <input type="number" min="0" className={inputCls} value={data.mid} onChange={(e) => set("mid", e.target.value)} />
          </Field>
          <Field label="Quiz Marks">
            <input type="number" min="0" className={inputCls} value={data.quiz} onChange={(e) => set("quiz", e.target.value)} />
          </Field>
          <Field label="Attendance Marks">
            <input type="number" min="0" className={inputCls} value={data.attendance} onChange={(e) => set("attendance", e.target.value)} />
          </Field>
          <Field label="Assignment Marks">
            <input type="number" min="0" className={inputCls} value={data.assignment} onChange={(e) => set("assignment", e.target.value)} />
          </Field>
        </div>
        <Field label="Target Grade">
          <div className="flex flex-wrap gap-2">
            {GRADE_TARGETS.map((g) => (
              <Pill
                key={g.grade}
                active={String(data.targetPercent) === String(g.percent)}
                onClick={() => set("targetPercent", String(g.percent))}
              >
                {g.grade} ({g.percent}%)
              </Pill>
            ))}
          </div>
        </Field>
        <Field label="Or Custom Target %">
          <input type="number" min="1" max="100" className={inputCls} value={data.targetPercent} onChange={(e) => set("targetPercent", e.target.value)} />
        </Field>
      </FormCard>

      <PreviewCard>
        {hasInput ? (
          <>
            <p className="text-center text-xs font-bold uppercase tracking-wider text-slate-400">
              Needed in the Final
            </p>
            <p
              className={`mt-2 text-center text-5xl font-bold ${
                r.impossible ? "text-red-500" : r.alreadySecured ? "text-emerald-500" : "text-brand-500"
              }`}
            >
              {r.alreadySecured ? "Done ✓" : `${r.neededMarks.toFixed(1)} / ${r.remainingWeight}`}
            </p>
            <div className="mt-5 space-y-2 text-sm text-slate-700">
              {summary.map((l, i) => (
                <p key={i}>{l}</p>
              ))}
            </div>
            <ActionButtons
              copyText={summary.join("\n")}
              onDownload={() =>
                downloadTextPdf({
                  fileName: "grade-plan.pdf",
                  title: "Grade Plan",
                  sections: [{ lines: summary }],
                })
              }
            />
          </>
        ) : (
          <p className="text-sm text-slate-500">
            Enter your marks so far and pick a target grade — the marks you need will appear here.
          </p>
        )}
      </PreviewCard>
    </ToolShell>
  );
}
