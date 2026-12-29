"use client";

import { useRef, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import ToolLayout from "../../../components/pdf/ToolLayout.jsx";
import { elementToPdf } from "../../../lib/convertTools.js";

const SAMPLE = `<h1 style="color:#0B1F3A">My Document</h1>
<p>This is a sample. Paste your own HTML here — headings, paragraphs,
lists and simple styles all work.</p>
<ul><li>First point</li><li>Second point</li></ul>`;


// Strip anything that can run code or load outside content before preview:
// script/iframe/object/embed/form/link/meta/base, on* handlers, javascript: URLs.
function sanitizeHtml(input) {
  if (typeof DOMParser === "undefined") return ""; // server prerender; client fills it
  const doc = new DOMParser().parseFromString(String(input || ""), "text/html");
  doc.querySelectorAll("script,iframe,object,embed,form,link,meta,base,style").forEach((el) => el.remove());
  doc.querySelectorAll("*").forEach((el) => {
    [...el.attributes].forEach((a) => {
      const name = a.name.toLowerCase();
      const val = a.value.trim().toLowerCase();
      if (name.startsWith("on") || ((name === "href" || name === "src" || name === "xlink:href") && (val.startsWith("javascript:") || val.startsWith("data:text/html"))))
        el.removeAttribute(a.name);
    });
  });
  return doc.body.innerHTML;
}

export default function HtmlToPdfPage() {
  const [html, setHtml] = useState(SAMPLE);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const previewRef = useRef(null);

  const run = async () => {
    if (!html.trim()) return setError("Please paste some HTML first.");
    setBusy(true);
    setError("");
    setDone("");
    try {
      await elementToPdf(previewRef.current, "webpage.pdf");
      setDone("✓ webpage.pdf downloaded.");
    } catch (e) {
      setError(e.message || "Could not convert this HTML.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolLayout
      title="HTML to PDF"
      description="Paste HTML code and convert it into a PDF."
      steps={[
        "Paste your HTML below",
        "Check the preview",
        "Click Convert — the PDF downloads",
      ]}
      error={error}
    >
      <label className="block">
        <span className="text-sm font-semibold text-slate-700">Your HTML</span>
        <textarea
          value={html}
          onChange={(e) => {
            setHtml(e.target.value);
            setDone("");
          }}
          rows={10}
          spellCheck={false}
          className="mt-1 w-full rounded-2xl border border-slate-300 bg-white p-4 font-mono text-sm text-slate-800"
        />
      </label>
      <div className="mt-5">
        <p className="text-sm font-semibold text-slate-700">Preview:</p>
        <div
          ref={previewRef}
          className="prose mt-2 max-h-96 overflow-auto rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-800"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
        />
      </div>
      <button
        type="button"
        onClick={run}
        disabled={busy || !html.trim()}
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
        Honest note: this converts pasted HTML code only. Converting a live web
        page from a URL needs a server.
      </p>
    </ToolLayout>
  );
}
