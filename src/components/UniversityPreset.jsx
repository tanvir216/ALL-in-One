"use client";

import { Field, inputCls } from "./FormControls.jsx";
import { UNIVERSITIES } from "../lib/studentTools.js";

/**
 * Pick a Bangladeshi university preset (name + city). The logo is
 * always uploaded by the student — no copied/fake logos are shipped.
 */
export default function UniversityPreset({ value, onPick }) {
  return (
    <Field label="University Preset (optional)">
      <select
        className={inputCls}
        value={value || ""}
        onChange={(e) => {
          const u = UNIVERSITIES.find((x) => x.name === e.target.value);
          if (u) onPick(u);
          else onPick(null);
        }}
      >
        <option value="">Choose your university…</option>
        {UNIVERSITIES.map((u) => (
          <option key={u.name} value={u.name}>
            {u.name}
          </option>
        ))}
      </select>
      <span className="mt-1 block text-xs text-slate-400">
        Name and city fill in automatically. Upload your university logo yourself below.
      </span>
    </Field>
  );
}
