"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import ToolLayout from "../../../components/pdf/ToolLayout.jsx";
import FileDropzone from "../../../components/pdf/FileDropzone.jsx";
import {
  excelToPdfBytes,
  readFileBytes,
  downloadBytes,
} from "../../../lib/convertTools.js";

export default function ExcelToPdfPage() {
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const run = async () => {
    if (!files[0]) return setError("Please add an Excel file first.");
    setBusy(true);
    setError("");
    setDone("");
    try {
      const bytes = await readFileBytes(files[0]);
      const out = await excelToPdfBytes(bytes);
      downloadBytes(new Uint8Array(out), "spreadsheet.pdf");
      setDone("✓ spreadsheet.pdf downloaded.");
    } catch (e) {
      setError(
        e.message ||
          "Could not convert — please check the file is a .xlsx file.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolLayout
      title="Excel to PDF"
      description="Convert an Excel spreadsheet (.xlsx) into a PDF."
      steps={["Add one .xlsx file", "Click Convert", "Download the PDF"]}
      error={error}
    >
      <FileDropzone
        files={files}
        onFiles={(l) => {
          setFiles(l);
          setDone("");
          setError("");
        }}
        accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        label="Drop an Excel file here (.xlsx)"
      />
      <button
        type="button"
        onClick={run}
        disabled={busy || !files[0]}
        className="btn-primary mt-6"
      >
        {busy ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Download size={16} />
        )}{" "}
        {busy ? "Converting…" : "Convert to PDF"}
      </button>
      {done && (
        <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>
      )}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Honest note: cell values and text are kept; cell colours, borders and
        complex formatting may look different. Formulas are shown as their
        calculated values.
      </p>
    </ToolLayout>
  );
}
