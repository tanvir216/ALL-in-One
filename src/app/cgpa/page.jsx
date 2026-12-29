"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Plus, Printer, Save, FolderOpen, Trash2, Target } from "lucide-react";
import { saveDraft, loadDraft, clearDraft } from "../../lib/pdf.js";
import { CGPA_DRAFT_KEY } from "../../lib/config.js";
import { Field, inputCls } from "../../components/FormControls.jsx";
import { retakeResult } from "../../lib/studentTools.js";

const GRADES = [
  { label: "A+ (4.00)", value: 4.0 },
  { label: "A (3.75)", value: 3.75 },
  { label: "A- (3.50)", value: 3.5 },
  { label: "B+ (3.25)", value: 3.25 },
  { label: "B (3.00)", value: 3.0 },
  { label: "B- (2.75)", value: 2.75 },
  { label: "C+ (2.50)", value: 2.5 },
  { label: "C (2.25)", value: 2.25 },
  { label: "D (2.00)", value: 2.0 },
  { label: "F (0.00)", value: 0 },
];

function newCourse() {
  return { name: "", credit: 3, grade: 4.0 };
}
function newSemester(n) {
  return {
    name: `Semester ${n}`,
    courses: [newCourse(), newCourse(), newCourse()],
  };
}
const DEFAULT_SEMESTERS = [newSemester(1)];

function semesterStats(sem) {
  const credits = sem.courses.reduce((s, c) => s + Number(c.credit || 0), 0);
  const points = sem.courses.reduce(
    (s, c) => s + Number(c.credit || 0) * Number(c.grade || 0),
    0,
  );
  return { credits, points, gpa: credits > 0 ? points / credits : 0 };
}

export default function CgpaCalculator() {
  const [semesters, setSemesters] = useState(DEFAULT_SEMESTERS);
  const [targetCgpa, setTargetCgpa] = useState(3.75);
  const [futureCredits, setFutureCredits] = useState(15);
  const [retake, setRetake] = useState({
    courseCredit: 3,
    oldGrade: 2.5,
    newGrade: 3.75,
  });
  const [note, setNote] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const draftRef = useRef({ semesters, targetCgpa, futureCredits });
  draftRef.current = { semesters, targetCgpa, futureCredits };
  const clearedRef = useRef(false);

  useEffect(() => {
    const draft = loadDraft(CGPA_DRAFT_KEY);
    if (draft && Array.isArray(draft.semesters) && draft.semesters.length > 0) {
      setSemesters(draft.semesters);
      if (draft.targetCgpa) setTargetCgpa(draft.targetCgpa);
      if (draft.futureCredits) setFutureCredits(draft.futureCredits);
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
    const t = setTimeout(
      () => saveDraft(CGPA_DRAFT_KEY, { semesters, targetCgpa, futureCredits }),
      300,
    );
    return () => clearTimeout(t);
  }, [semesters, targetCgpa, futureCredits, hydrated]);

  // Flush the latest edit immediately when the page is leaving.
  useEffect(() => {
    if (!hydrated) return;
    const flush = () => {
      if (!clearedRef.current) saveDraft(CGPA_DRAFT_KEY, draftRef.current);
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
    };
  }, [hydrated]);

  const totals = useMemo(() => {
    let credits = 0;
    let points = 0;
    semesters.forEach((s) => {
      const st = semesterStats(s);
      credits += st.credits;
      points += st.points;
    });
    return { credits, points, cgpa: credits > 0 ? points / credits : 0 };
  }, [semesters]);

  const planner = useMemo(() => {
    const target = Number(targetCgpa);
    const future = Number(futureCredits);
    if (!target || target <= 0 || target > 4 || !future || future <= 0)
      return null;
    if (totals.credits === 0) return { needed: target, verdict: "no-courses" };
    const needed =
      (target * (totals.credits + future) - totals.points) / future;
    if (needed <= 0) return { needed, verdict: "already" };
    if (needed > 4) return { needed, verdict: "impossible" };
    return { needed, verdict: "possible" };
  }, [targetCgpa, futureCredits, totals]);

  function updateCourse(si, ci, key, value) {
    setSemesters(
      semesters.map((s, i) =>
        i === si
          ? {
              ...s,
              courses: s.courses.map((c, j) =>
                j === ci ? { ...c, [key]: value } : c,
              ),
            }
          : s,
      ),
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link
        href="/"
        className="text-sm font-medium text-slate-500 hover:text-brand-500"
      >
        ← Back to Home
      </Link>
      <h1 className="mt-2 font-display text-3xl font-bold text-navy-950">
        CGPA Calculator
      </h1>
      <p className="text-slate-600">
        Calculate your CGPA on the 4.00 scale, track every semester, and plan
        the grades you still need.
      </p>
      {note && (
        <p className="mt-2 text-sm font-medium text-emerald-600">{note}</p>
      )}

      {/* ---- Live CGPA banner (also the printable report) ---- */}
      <section className="print-area mt-6 rounded-3xl bg-gradient-to-r from-navy-950 via-navy-700 to-navy-900 p-6 text-center text-white shadow-lg">
        <p className="text-xs font-bold tracking-[0.25em] text-orange-100">
          YOUR CGPA
        </p>
        <p className="mt-1 text-5xl font-bold">{totals.cgpa.toFixed(2)}</p>
        <p className="mt-2 text-sm text-orange-100">
          {semesters.length} semester{semesters.length > 1 ? "s" : ""} ·{" "}
          {totals.credits} credits · 4.00 scale
        </p>
        <p className="mt-1 text-xs text-orange-100">
          Total grade points earned: {totals.points.toFixed(2)}
        </p>
      </section>

      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-navy-950">
          <Target size={18} className="text-brand-500" /> Target CGPA Planner
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Tell us the CGPA you want and how many credits you still plan to take
          — we show the average grade point you need in those credits.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Target CGPA (0 – 4.00)">
            <input
              type="number"
              min="0"
              max="4"
              step="0.01"
              className={inputCls}
              value={targetCgpa}
              onChange={(e) => setTargetCgpa(e.target.value)}
            />
          </Field>
          <Field label="Future credits you plan to take">
            <input
              type="number"
              min="1"
              step="1"
              className={inputCls}
              value={futureCredits}
              onChange={(e) => setFutureCredits(e.target.value)}
            />
          </Field>
        </div>
        {planner && (
          <div className="mt-4 rounded-2xl bg-orange-50 p-4 text-sm">
            {planner.verdict === "no-courses" && (
              <p>
                Enter your courses above first — with no credits yet, your
                target CGPA is simply the average you need in every course:{" "}
                <strong>{planner.needed.toFixed(2)}</strong>.
              </p>
            )}
            {planner.verdict === "already" && (
              <p>
                🎉 You have{" "}
                <strong>already reached {Number(targetCgpa).toFixed(2)}</strong>{" "}
                — even with 0.00 in your next {futureCredits} credits your CGPA
                would stay at or above target.
              </p>
            )}
            {planner.verdict === "impossible" && (
              <p>
                ⚠️ To reach <strong>{Number(targetCgpa).toFixed(2)}</strong> in
                only {futureCredits} more credits you would need an average of{" "}
                <strong>{planner.needed.toFixed(2)}</strong> — above the 4.00
                maximum. Lower the target or plan more credits.
              </p>
            )}
            {planner.verdict === "possible" && (
              <p>
                To reach <strong>{Number(targetCgpa).toFixed(2)}</strong>, you
                need an average of{" "}
                <strong className="text-brand-600">
                  {planner.needed.toFixed(2)}
                </strong>{" "}
                over your next {futureCredits} credits (about{" "}
                {planner.needed >= 3.75
                  ? "an A average"
                  : planner.needed >= 3.5
                    ? "an A− average"
                    : planner.needed >= 3.25
                      ? "a B+ average"
                      : planner.needed >= 3.0
                        ? "a B average"
                        : "a C+ average or better"}
                ).
              </p>
            )}
          </div>
        )}
      </section>

      {/* ---- Semesters ---- */}
      {semesters.map((sem, si) => {
        const st = semesterStats(sem);
        const diff = st.gpa - Number(targetCgpa || 0);
        return (
          <section
            key={si}
            className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                className="rounded-lg border border-transparent bg-transparent px-2 py-1 text-lg font-bold text-navy-950 outline-none hover:border-slate-300 focus:border-brand-500"
                value={sem.name}
                onChange={(e) =>
                  setSemesters(
                    semesters.map((s, i) =>
                      i === si ? { ...s, name: e.target.value } : s,
                    ),
                  )
                }
              />
              <div className="text-right">
                <p className="text-sm">
                  Semester GPA:{" "}
                  <strong className="text-brand-600">
                    {st.gpa.toFixed(2)}
                  </strong>{" "}
                  · {st.credits} credits
                </p>
                {targetCgpa ? (
                  <p className="text-xs text-slate-500">
                    Target GPA {Number(targetCgpa).toFixed(2)}:{" "}
                    {diff >= 0
                      ? `+${diff.toFixed(2)} above target ✓`
                      : `${diff.toFixed(2)} below target`}
                  </p>
                ) : null}
              </div>
            </div>

            {sem.courses.map((course, ci) => (
              <div
                key={ci}
                className="mt-3 grid gap-2 rounded-2xl border border-slate-100 bg-slate-50/60 p-3 sm:grid-cols-[1fr_90px_160px_auto]"
              >
                <input
                  className={inputCls}
                  placeholder="Course name (e.g. CSE-101)"
                  value={course.name}
                  onChange={(e) => updateCourse(si, ci, "name", e.target.value)}
                />
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className={inputCls}
                  placeholder="Credit"
                  value={course.credit}
                  onChange={(e) =>
                    updateCourse(si, ci, "credit", Number(e.target.value))
                  }
                />
                <select
                  className={inputCls}
                  value={course.grade}
                  onChange={(e) =>
                    updateCourse(si, ci, "grade", Number(e.target.value))
                  }
                >
                  {GRADES.map((g) => (
                    <option key={g.label} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setSemesters(
                      semesters.map((s, i) =>
                        i === si
                          ? {
                              ...s,
                              courses: s.courses.filter((_, j) => j !== ci),
                            }
                          : s,
                      ),
                    )
                  }
                  className="text-sm font-semibold text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setSemesters(
                  semesters.map((s, i) =>
                    i === si
                      ? { ...s, courses: [...s.courses, newCourse()] }
                      : s,
                  ),
                )
              }
              className="mt-4 inline-flex items-center gap-1 rounded-full border border-brand-500 px-4 py-2 text-sm font-semibold text-brand-500 hover:bg-orange-50"
            >
              <Plus size={15} /> Add course
            </button>
            {semesters.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setSemesters(semesters.filter((_, i) => i !== si))
                }
                className="ml-3 text-sm font-semibold text-red-500 hover:text-red-700"
              >
                Remove semester
              </button>
            )}
          </section>
        );
      })}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() =>
            setSemesters([...semesters, newSemester(semesters.length + 1)])
          }
          className="btn-primary"
        >
          <Plus size={16} /> Add Semester
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:border-brand-500"
        >
          <Printer size={16} /> Print Report
        </button>
        <button
          type="button"
          onClick={() => {
            saveDraft(CGPA_DRAFT_KEY, { semesters, targetCgpa, futureCredits });
            setNote("Saved in this browser.");
          }}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-500 px-5 py-3 text-sm font-semibold text-emerald-600 hover:bg-emerald-50"
        >
          <Save size={16} /> Save
        </button>
        <button
          type="button"
          onClick={() => {
            const d = loadDraft(CGPA_DRAFT_KEY);
            if (d?.semesters) {
              setSemesters(d.semesters);
              setTargetCgpa(d.targetCgpa ?? 3.75);
              setFutureCredits(d.futureCredits ?? 15);
              setNote("Draft loaded.");
            } else setNote("No saved draft found.");
          }}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:border-brand-500"
        >
          <FolderOpen size={16} /> Load
        </button>
        <button
          type="button"
          onClick={() => {
            clearDraft(CGPA_DRAFT_KEY);
            clearedRef.current = true;
            setNote(
              "Saved draft cleared. It will auto-save again when you edit.",
            );
          }}
          className="inline-flex items-center gap-2 rounded-full border border-red-300 px-5 py-3 text-sm font-semibold text-red-500 hover:bg-red-50"
        >
          <Trash2 size={16} /> Clear
        </button>
      </div>

      {/* ---- Retake / improvement ---- */}
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-bold text-navy-950">Retake / Improvement Calculator</h2>
        <p className="mt-1 text-sm text-slate-600">
          If you retake a course, how much will your CGPA change? This uses the
          common policy where the new grade replaces the old one — check your
          own university rule, some cap the retake grade.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label="Course Credit">
            <input type="number" min="0.5" step="0.5" className={inputCls}
              value={retake.courseCredit}
              onChange={(e) => setRetake({ ...retake, courseCredit: e.target.value })} />
          </Field>
          <Field label="Previous Grade">
            <select className={inputCls} value={retake.oldGrade}
              onChange={(e) => setRetake({ ...retake, oldGrade: Number(e.target.value) })}>
              {GRADES.map((g) => <option key={g.label} value={g.value}>{g.label}</option>)}
            </select>
          </Field>
          <Field label="Expected Retake Grade">
            <select className={inputCls} value={retake.newGrade}
              onChange={(e) => setRetake({ ...retake, newGrade: Number(e.target.value) })}>
              {GRADES.map((g) => <option key={g.label} value={g.value}>{g.label}</option>)}
            </select>
          </Field>
        </div>
        {(() => {
          const r = retakeResult({
            currentCgpa: totals.cgpa,
            totalCredits: totals.credits,
            courseCredit: retake.courseCredit,
            oldGrade: retake.oldGrade,
            newGrade: retake.newGrade,
          });
          if (!r) return <p className="mt-3 text-sm text-slate-500">Add your courses above first — the retake result uses your current CGPA and total credits.</p>;
          return (
            <p className="mt-4 rounded-2xl bg-orange-50 px-4 py-3 text-sm font-medium text-slate-800">
              After retake: CGPA {totals.cgpa.toFixed(2)} →{" "}
              <span className="font-bold text-brand-600">{r.newCgpa.toFixed(2)}</span>{" "}
              ({r.change >= 0 ? "+" : ""}{r.change.toFixed(2)})
            </p>
          );
        })()}
      </section>

      {/* Grading scale reference */}
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-bold text-navy-950">Grading Scale (4.00)</h2>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="py-2">Grade</th>
              <th>Point</th>
            </tr>
          </thead>
          <tbody>
            {GRADES.map((g) => (
              <tr
                key={g.label}
                className="border-b border-slate-100 last:border-0"
              >
                <td className="py-2 font-medium">{g.label.split(" ")[0]}</td>
                <td>{g.value.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
