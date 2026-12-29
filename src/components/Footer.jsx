// Footer.jsx — footer shown on every page (in layout.jsx).
"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageProvider.jsx";
import { STUDENT_TOOL_LINKS } from "../lib/i18n.js";

export default function Footer() {
  const { t } = useLanguage();
  const mainLinks = [
    { href: "/cover", label: t.cover },
    { href: "/cv", label: t.cv },
    { href: "/cgpa", label: t.cgpa },
    { href: "/templates", label: t.templates },
  ];
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-bold text-navy-950">
            Versity<span className="text-brand-500">Report</span>
          </p>
          <p className="mt-2 text-sm text-slate-500">{t.footerText}</p>
        </div>
        <div>
          <p className="font-semibold text-navy-950">{t.tools}</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-500">
            {mainLinks.map((l) => (
              <li key={l.href}>
                <Link className="hover:text-brand-500" href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-semibold text-navy-950">{t.studentTools}</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-500">
            {STUDENT_TOOL_LINKS.map((l) => (
              <li key={l.href}>
                <Link className="hover:text-brand-500" href={l.href}>{t[l.key]}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-semibold text-navy-950">{t.quickLinks}</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-500">
            <li><Link className="hover:text-brand-500" href="/">{t.home}</Link></li>
            {mainLinks.map((l) => (
              <li key={l.href}>
                <Link className="hover:text-brand-500" href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="border-t border-slate-200 py-4 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} VersityReport • Created by Tanvir. {t.footerNote}
      </p>
    </footer>
  );
}
