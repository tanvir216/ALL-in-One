"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import ToolLayout from "../../../components/pdf/ToolLayout.jsx";
import FileDropzone from "../../../components/pdf/FileDropzone.jsx";
import {
  compressPdf,
  readFileBytes,
  downloadBytes,
  getPdfPageCount,
  formatBytes,
} from "../../../lib/pdfTools.js";

export default function CompressPage() {
  const [files, setFiles] = useState([]);
  const [pageCount, setPageCount] = useState(0);
  const [quality, setQuality] = useState("medium");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const onFiles = async (list) => {
    setFiles(list);
    setResult(null);
    setError("");
    if (list[0]) {
      try {
        setPageCount(await getPdfPageCount(await readFileBytes(list[0])));
      } catch {
        setError("That file is not a valid PDF.");
        setPageCount(0);
      }
    }
  };

  const run = async () => {
    if (!files[0]) return setError("Please add a PDF file first.");
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const bytes = await readFileBytes(files[0]);
      const out = await compressPdf(bytes, quality);
      const savedPct = Math.max(
        0,
        Math.round((1 - out.length / bytes.length) * 100),
      );
      setResult({
        bytes: out,
        before: bytes.length,
        after: out.length,
        savedPct,
      });
      downloadBytes(out, "compressed.pdf");
    } catch (e) {
      setError(`Could not compress the file. (${e.message})`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolLayout
      title="Compress PDF"
      description="Reduce file size while keeping the PDF readable."
      steps={[
        "Add one PDF file",
        "Choose a quality level",
        "Click Compress — the smaller PDF downloads",
      ]}
      error={error}
    >
      <FileDropzone
        files={files}
        onFiles={onFiles}
        accept=".pdf,application/pdf"
        label="Drop a PDF file here"
      />
      {files[0] && (
        <p className="mt-3 text-sm text-slate-600">
          {files[0].name} — {formatBytes(files[0].size)}
          {pageCount ? ` · ${pageCount} pages` : ""}
        </p>
      )}
      <div className="mt-4">
        <p className="text-sm font-semibold text-slate-700">Quality</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {[
            ["high", "High — best quality, least saving"],
            ["medium", "Medium — balanced"],
            ["low", "Low — smallest file"],
          ].map(([v, label]) => (
            <button
              key={v}
              type="button"
              onClick={() => setQuality(v)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${quality === v ? "bg-gradient-to-r from-orange-500 to-amber-400 text-white shadow-md shadow-orange-300/50" : "border border-slate-300 bg-white"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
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
        {busy ? "Compressing…" : "Compress PDF"}
      </button>
      {result && (
        <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          ✓ compressed.pdf downloaded — {formatBytes(result.before)} →{" "}
          {formatBytes(result.after)}({result.savedPct}% smaller).
          {result.savedPct === 0 &&
            " This PDF was already optimised, so it could not get much smaller — that is normal."}
        </div>
      )}
      <p className="mt-4 text-xs text-slate-500">
        Note: this tool re-saves the PDF without unnecessary data. Image-heavy
        PDFs shrink a lot; already small or optimised PDFs may barely shrink.
      </p>
    </ToolLayout>
  );
}
