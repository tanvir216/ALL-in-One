// /tools — index page listing ALL tools, grouped by category like iLovePDF.
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import {
  PDF_TOOLS,
  toolsByCategory,
} from "../../components/pdf/pdfToolsMeta.js";

export const metadata = { title: "PDF Tools — VersityReport" };

export default function ToolsIndex() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-center font-display text-3xl font-bold text-navy-950">
        PDF Tools
      </h1>
      <p className="mx-auto mt-2 max-w-2xl text-center text-slate-600">
        Merge, split, compress, convert and more — free, in your browser. Your
        files never leave this device.
      </p>
      <p className="mt-3 text-center text-xs font-semibold text-emerald-700">
        <Lock size={12} className="mr-1 inline" /> 100% private • No sign-up •
        No watermark • {PDF_TOOLS.length} free tools
      </p>
      {toolsByCategory().map((group) => (
        <section key={group.category} className="mt-10">
          <h2 className="font-bold text-navy-950">
            {group.category}{" "}
            <span className="font-normal text-slate-400">
              ({group.tools.length})
            </span>
          </h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {group.tools.map((t) => (
              <Link
                key={t.slug}
                href={t.href}
                className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-brand-500">
                  <t.icon size={22} />
                </span>
                <h3 className="mt-4 text-lg font-bold text-navy-950">
                  {t.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{t.text}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-500 group-hover:text-brand-600">
                  Open tool <ArrowRight size={15} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
