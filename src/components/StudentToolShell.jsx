"use client";

import { useEffect, useState } from "react";
import { Download, Copy, Check } from "lucide-react";
import { loadDraft, saveDraft } from "../lib/pdf.js";
import { useLanguage } from "./LanguageProvider.jsx";

/** Draft state that auto-saves to localStorage (same pattern as builders). */
export function useDraftState(key, defaults) {
  const [data, setData] = useState(defaults);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const draft = loadDraft(key);
    if (draft) setData({ ...defaults, ...draft });
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => saveDraft(key, data), 300);
    return () => clearTimeout(t);
  }, [data, hydrated, key]);
  const set = (field, value) => setData((d) => ({ ...d, [field]: value }));
  return [data, setData, set];
}

export function ToolShell({ title, subtitle, children }) {
  const { t } = useLanguage();
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-navy-950 sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-slate-600">{subtitle}</p>
      <p className="mt-1 text-xs text-slate-400">{t.draftSaved}</p>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">{children}</div>
    </main>
  );
}

export function FormCard({ children }) {
  return (
    <section className="min-w-0 space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      {children}
    </section>
  );
}

export function PreviewCard({ children }) {
  return (
    <section className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
      {children}
    </section>
  );
}

export function ActionButtons({ onDownload, copyText }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  async function onCopy() {
    try {
      await navigator.clipboard.writeText(copyText || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }
  return (
    <div className="mt-5 flex flex-wrap gap-3">
      {onDownload && (
        <button type="button" onClick={onDownload} className="btn-primary">
          <Download size={16} /> {t.downloadPdf}
        </button>
      )}
      {copyText != null && (
        <button type="button" onClick={onCopy} className="btn-secondary">
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? t.copied : t.copyText}
        </button>
      )}
    </div>
  );
}
