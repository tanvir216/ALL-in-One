// Sign PDF — draw a signature on a canvas (or upload one) and stamp it
// onto chosen pages of a PDF.
"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Eraser, Trash2 } from "lucide-react";
import ToolLayout from "../../../components/pdf/ToolLayout.jsx";
import FileDropzone from "../../../components/pdf/FileDropzone.jsx";
import {
  signPdfBytes,
  readFileBytes,
  downloadBytes,
} from "../../../lib/convertTools.js";
import { getPdfPageCount } from "../../../lib/pdfTools.js";

export default function SignPdfPage() {
  const [files, setFiles] = useState([]);
  const [pageCount, setPageCount] = useState(0);
  const [pagesText, setPagesText] = useState("");
  const [sigData, setSigData] = useState("");
  const [sigUploaded, setSigUploaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const canvasRef = useRef(null);
  const drawing = useRef(false);

  const onFiles = async (list) => {
    setFiles(list);
    setDone("");
    setError("");
    if (list[0]) {
      try {
        setPageCount(await getPdfPageCount(await readFileBytes(list[0])));
        setPagesText("");
      } catch {
        setError("That file is not a valid PDF.");
        setPageCount(0);
      }
    }
  };

  // Signature canvas: draw with mouse / touch.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#0B1F3A";
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      const t = e.touches?.[0];
      return {
        x: (t ? t.clientX : e.clientX) - r.left,
        y: (t ? t.clientY : e.clientY) - r.top,
      };
    };
    const start = (e) => {
      e.preventDefault();
      drawing.current = true;
      const p = pos(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    };
    const move = (e) => {
      if (!drawing.current) return;
      e.preventDefault();
      const p = pos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };
    const end = () => {
      drawing.current = false;
      setSigUploaded(false);
      setSigData(canvas.toDataURL("image/png"));
    };
    canvas.addEventListener("mousedown", start);
    canvas.addEventListener("mousemove", move);
    canvas.addEventListener("mouseup", end);
    canvas.addEventListener("touchstart", start, { passive: false });
    canvas.addEventListener("touchmove", move, { passive: false });
    canvas.addEventListener("touchend", end);
    return () => {
      canvas.removeEventListener("mousedown", start);
      canvas.removeEventListener("mousemove", move);
      canvas.removeEventListener("mouseup", end);
      canvas.removeEventListener("touchstart", start);
      canvas.removeEventListener("touchmove", move);
      canvas.removeEventListener("touchend", end);
    };
  }, []);

  const clearSig = () => {
    const canvas = canvasRef.current;
    if (canvas)
      canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    setSigData("");
    setSigUploaded(false);
  };

  const onSigImage = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      setSigData(reader.result);
      setSigUploaded(true);
    };
    reader.readAsDataURL(f);
    e.target.value = "";
  };

  const run = async () => {
    if (!files[0]) return setError("Please add a PDF file first.");
    if (!sigData)
      return setError(
        "Please draw your signature or upload a signature image first.",
      );
    let indices = null;
    if (pagesText.trim()) {
      indices = pagesText
        .split(",")
        .map((s) => parseInt(s.trim(), 10) - 1)
        .filter((n) => !isNaN(n) && n >= 0 && n < pageCount);
      if (!indices.length)
        return setError(
          "Enter page numbers between 1 and " + pageCount + ", e.g. 1, 3",
        );
    }
    setBusy(true);
    setError("");
    setDone("");
    try {
      const bytes = await readFileBytes(files[0]);
      const out = await signPdfBytes(bytes, sigData, { pages: indices });
      downloadBytes(new Uint8Array(out), "signed.pdf");
      setDone("✓ signed.pdf downloaded.");
    } catch (e) {
      setError(e.message || "Could not sign the file.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolLayout
      title="Sign PDF"
      description="Draw or upload a signature and stamp it on your PDF."
      steps={[
        "Add one PDF file",
        "Draw your signature below (or upload one)",
        "Click Sign — the signed PDF downloads",
      ]}
      error={error}
    >
      <FileDropzone
        files={files}
        onFiles={onFiles}
        accept=".pdf,application/pdf"
        label="Drop a PDF file here"
      />
      {pageCount > 0 && (
        <p className="mt-3 text-sm text-slate-600">
          This PDF has <b>{pageCount}</b> pages. The signature is stamped at the
          bottom of the page.
        </p>
      )}
      <div className="mt-5">
        <p className="text-sm font-semibold text-slate-700">
          Your signature — draw here:
        </p>
        <canvas
          ref={canvasRef}
          width={520}
          height={160}
          className="mt-2 w-full touch-none rounded-2xl border border-slate-300 bg-white"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={clearSig}
            className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
          >
            <Eraser size={15} /> Clear
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700">
            Upload signature image
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onSigImage}
            />
          </label>
        </div>
        {sigUploaded && sigData && (
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sigData}
              alt="Uploaded signature"
              className="h-14 max-w-[180px] rounded-md border border-slate-200 bg-white object-contain"
            />
            <span className="min-w-0 flex-1 text-sm font-medium text-slate-600">
              Signature image added
            </span>
            <button
              type="button"
              onClick={clearSig}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50"
            >
              <Trash2 size={13} /> Remove
            </button>
          </div>
        )}
      </div>
      <label className="mt-4 block">
        <span className="text-sm font-semibold text-slate-700">
          Pages to sign (leave empty for all pages)
        </span>
        <input
          value={pagesText}
          onChange={(e) => setPagesText(e.target.value)}
          placeholder="e.g. 1, 3"
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
        />
      </label>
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
        {busy ? "Signing…" : "Sign PDF"}
      </button>
      {done && (
        <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>
      )}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Note: this stamps your drawn signature image onto the PDF. It is not a
        certified digital signature — certified e-signatures need a server.
      </p>
    </ToolLayout>
  );
}
