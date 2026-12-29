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
  assignmentTitle: "",
  groupNo: "",
  section: "",
  teacherName: "",
  date: "",
  logo: null,
  members: [
    { name: "", id: "" },
    { name: "", id: "" },
    { name: "", id: "" },
  ],
};

export default function GroupCoverPage() {
  const [data, setData, set] = useDraftState("versityreport-group-draft-v1", DEFAULTS);
  const members = data.members.filter((m) => m.name.trim() || m.id.trim());

  function updateMember(i, field, value) {
    setData((d) => ({
      ...d,
      members: d.members.map((m, j) => (j === i ? { ...m, [field]: value } : m)),
    }));
  }

  const coverLines = [
    data.university || "Your University",
    data.city,
    data.department ? `Department of ${data.department}` : "",
    "",
    "GROUP ASSIGNMENT",
    data.assignmentTitle || "Assignment Title",
    data.courseTitle ? `Course: ${data.courseTitle}` : "",
    data.courseCode ? `Course Code: ${data.courseCode}` : "",
    data.groupNo ? `Group No: ${data.groupNo}` : "",
    data.section ? `Section: ${data.section}` : "",
  ].filter((l, i, a) => l !== "" || a[i - 1] !== "");
  const memberLines = members.map(
    (m, i) => `${i + 1}.  ${m.name || "—"}${m.id ? `  —  ID: ${m.id}` : ""}`,
  );
  const footerLines = [
    data.teacherName ? `Submitted To: ${data.teacherName}` : "",
    data.date ? `Date of Submission: ${data.date}` : "",
  ].filter(Boolean);

  return (
    <ToolShell
      title="Group Assignment Cover"
      subtitle="A cover page for group work, with a clean table of every member's name and student ID."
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
          <Field label="Assignment Title">
            <input className={inputCls} value={data.assignmentTitle} onChange={(e) => set("assignmentTitle", e.target.value)} />
          </Field>
          <Field label="Group No">
            <input className={inputCls} value={data.groupNo} onChange={(e) => set("groupNo", e.target.value)} />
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
          <p className="mb-2 text-sm font-bold text-navy-950">Group Members</p>
          <div className="space-y-2">
            {data.members.map((m, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className={inputCls}
                  placeholder={`Member ${i + 1} name`}
                  value={m.name}
                  onChange={(e) => updateMember(i, "name", e.target.value)}
                />
                <input
                  className={`${inputCls} !w-36 shrink-0`}
                  placeholder="Student ID"
                  value={m.id}
                  onChange={(e) => updateMember(i, "id", e.target.value)}
                />
                <button
                  type="button"
                  aria-label="Remove member"
                  onClick={() => setData((d) => ({ ...d, members: d.members.filter((_, j) => j !== i) }))}
                  className="shrink-0 rounded-lg border border-red-300 bg-white px-2.5 text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setData((d) => ({ ...d, members: [...d.members, { name: "", id: "" }] }))}
            className="btn-secondary mt-3"
          >
            <Plus size={16} /> Add Member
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
                  l === "GROUP ASSIGNMENT"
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
        <table className="mt-6 w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="border border-slate-200 bg-navy-950 px-3 py-2 text-left text-white">#</th>
              <th className="border border-slate-200 bg-navy-950 px-3 py-2 text-left text-white">Member Name</th>
              <th className="border border-slate-200 bg-navy-950 px-3 py-2 text-left text-white">Student ID</th>
            </tr>
          </thead>
          <tbody>
            {(members.length ? members : [{ name: "Your Name", id: "—" }]).map((m, i) => (
              <tr key={i}>
                <td className="border border-slate-200 px-3 py-2">{i + 1}</td>
                <td className="border border-slate-200 px-3 py-2">{m.name || "—"}</td>
                <td className="border border-slate-200 px-3 py-2">{m.id || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {footerLines.length > 0 && (
          <div className="mt-5 space-y-1 text-center text-sm text-slate-700">
            {footerLines.map((l, i) => (
              <p key={i}>{l}</p>
            ))}
          </div>
        )}
        <ActionButtons
          copyText={[...coverLines, "", "Group Members", ...memberLines, "", ...footerLines].join("\n")}
          onDownload={() =>
            downloadTextPdf({
              fileName: "group-assignment-cover.pdf",
              sections: [
                { lines: coverLines },
                { heading: "Group Members", lines: memberLines },
                { lines: ["", ...footerLines] },
              ],
            })
          }
        />
      </PreviewCard>
    </ToolShell>
  );
}
