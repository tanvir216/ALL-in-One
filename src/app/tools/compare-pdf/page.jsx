"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import ToolLayout from "../../../components/pdf/ToolLayout.jsx";
import FileDropzone from "../../../components/pdf/FileDropzone.jsx";
import { pdfTextPerPage, readFileBytes } from "../../../lib/convertTools.js";

function diffLines(aLines, bLines) {
  const aSet = new Set(aLines);
  const bSet = new Set(bLines);
  return {
    onlyA: aLines.filter((l) => !bSet.has(l)),
    onlyB: bLines.filter((l) => !aSet.has(l)),
    common: aLines.filter((l) => bSet.has(l)).length,
  };
}

export default function ComparePdfPage() {
  const [fileA, setFileA] = useState([]);
  const [fileB, setFileB] = useState([]);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    if (!fileA[0] || !fileB[0])
      return setError("Please add both PDF files first.");
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const [aBytes, bBytes] = [
        await readFileBytes(fileA[0]),
        await readFileBytes(fileB[0]),
      ];
      const [aPages, bPages] = [
        await pdfTextPerPage(aBytes),
        await pdfTextPerPage(bBytes),
      ];
      const pages = [];
      const max = Math.max(aPages.length, bPages.length);
      for (let i = 0; i < max; i++) {
        const aLines = (aPages[i] || "")
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        const bLines = (bPages[i] || "")
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        pages.push({
          page: i + 1,
          ...diffLines(aLines, bLines),
          aCount: aLines.length,
          bCount: bLines.length,
        });
      }
      setResult({ aPages: aPages.length, bPages: bPages.length, pages });
    } catch (e) {
      setError(
        e.message ||
          "Could not compare — please check both files are valid PDFs.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolLayout
      title="Compare PDF"
      description="Compare two PDFs side by side and spot the differences."
      steps={[
        "Add the first PDF",
        "Add the second PDF",
        "Click Compare — see what changed",
      ]}
      error={error}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-700">
            First PDF (A)
          </p>
          <FileDropzone
            files={fileA}
            onFiles={(l) => {
              setFileA(l);
              setResult(null);
              setError("");
            }}
            accept=".pdf,application/pdf"
            label="Drop PDF A here"
          />
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-700">
            Second PDF (B)
          </p>
          <FileDropzone
            files={fileB}
            onFiles={(l) => {
              setFileB(l);
              setResult(null);
              setError("");
            }}
            accept=".pdf,application/pdf"
            label="Drop PDF B here"
          />
        </div>
      </div>
      <button
        type="button"
        onClick={run}
        disabled={busy || !fileA[0] || !fileB[0]}
        className="btn-primary mt-6"
      >
        {busy ? <Loader2 size={16} className="animate-spin" /> : "Compare PDFs"}
      </button>
      {result && (
        <div className="mt-5">
          <p className="text-sm font-semibold text-slate-700">
            PDF A: {result.aPages} pages · PDF B: {result.bPages} pages
          </p>
          <div className="mt-3 space-y-3">
            {result.pages.map((p) => (
              <div
                key={p.page}
                className="rounded-2xl border border-slate-200 bg-white p-4"
              >
                <p className="font-semibold text-navy-950">
                  Page {p.page} — {p.common} matching lines · {p.onlyA.length}{" "}
                  only in A · {p.onlyB.length} only in B
                </p>
                {p.onlyA.length > 0 && (
                  <p className="mt-2 text-sm">
                    <span className="font-semibold text-red-600">
                      Only in A:
                    </span>{" "}
                    <span className="text-slate-600">
                      {p.onlyA.slice(0, 3).join(" | ")}
                      {p.onlyA.length > 3 ? " …" : ""}
                    </span>
                  </p>
                )}
                {p.onlyB.length > 0 && (
                  <p className="mt-1 text-sm">
                    <span className="font-semibold text-emerald-600">
                      Only in B:
                    </span>{" "}
                    <span className="text-slate-600">
                      {p.onlyB.slice(0, 3).join(" | ")}
                      {p.onlyB.length > 3 ? " …" : ""}
                    </span>
                  </p>
                )}
                {p.onlyA.length === 0 && p.onlyB.length === 0 && (
                  <p className="mt-1 text-sm text-emerald-600">
                    ✓ This page is identical.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Honest note: this compares the extracted text of each page, line by
        line. It does not compare images or exact visual layout — scanned PDFs
        need OCR first (use the OCR PDF tool).
      </p>
    </ToolLayout>
  );
}
