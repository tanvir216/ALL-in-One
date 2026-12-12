"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  ChevronDown,
  Menu,
  X,
  FileText as CoverIcon,
  Briefcase,
} from "lucide-react";
import { PDF_TOOLS, toolsByCategory } from "./pdf/pdfToolsMeta.js";

const PLAIN_LINKS = [
  { href: "/cover", label: "Cover Page" },
  { href: "/cv", label: "CV Builder" },
  { href: "/cgpa", label: "CGPA Calculator" },
];

export default function Header() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState(null); // 'pdf' | 'templates' | null
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobilePdfOpen, setMobilePdfOpen] = useState(false);
  const navRef = useRef(null);

  // Close any open dropdown when the user clicks outside the nav.
  useEffect(() => {
    function onPointerDown(e) {
      if (navRef.current && !navRef.current.contains(e.target))
        setOpenMenu(null);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  function onKeyDown(e) {
    if (e.key === "Escape") setOpenMenu(null);
  }

  const linkCls = (href) =>
    `text-sm font-medium transition ${pathname === href ? "text-brand-500" : "text-slate-600 hover:text-brand-500"}`;

  function Dropdown({ id, label, href, items, grouped = false }) {
    const open = openMenu === id;
    return (
      <div
        className="relative"
        onMouseEnter={() => setOpenMenu(id)}
        onMouseLeave={() => setOpenMenu(null)}
        onKeyDown={onKeyDown}
      >
        <span className="flex items-center gap-0.5">
          <Link
            href={href}
            onFocus={() => setOpenMenu(id)}
            className={linkCls(href)}
          >
            {label}
          </Link>
          <button
            type="button"
            aria-label={`Show ${label} options`}
            aria-expanded={open}
            aria-haspopup="true"
            onClick={() => setOpenMenu(open ? null : id)}
            onFocus={() => setOpenMenu(id)}
            className="rounded p-0.5 text-slate-500 transition hover:text-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <ChevronDown
              size={15}
              className={`transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
        </span>
        {open && grouped && (
          <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2">
            <div className="max-h-[70vh] w-[560px] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-navy-950/10">
              <div className="grid grid-cols-2 gap-x-4">
                {toolsByCategory().map((group) => (
                  <div key={group.category} className="mb-3 break-inside-avoid">
                    <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {group.category}
                    </p>
                    {group.tools.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-1.5 transition hover:bg-orange-50"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-brand-500">
                          <item.icon size={14} />
                        </span>
                        <span className="text-sm font-semibold text-navy-950">
                          {item.title}
                        </span>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
              <Link
                href="/tools"
                onClick={() => setOpenMenu(null)}
                className="mt-1 block rounded-xl bg-navy-950 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-navy-700"
              >
                See all tools →
              </Link>
            </div>
          </div>
        )}
        {open && !grouped && (
          <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2">
            <div className="w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-navy-950/10">
              {items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenMenu(null)}
                  className="flex items-start gap-3 rounded-xl px-3 py-2 transition hover:bg-orange-50"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-brand-500">
                    <item.icon size={16} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-navy-950">
                      {item.label}
                    </span>
                    {item.text && (
                      <span className="block text-xs text-slate-500">
                        {item.text}
                      </span>
                    )}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow">
            <FileText size={18} />
          </span>
          <span className="leading-tight">
            <span className="block text-xl font-bold text-navy-950">
              Versity<span className="text-brand-500">Report</span>
            </span>
            <span className="block text-[10px] font-medium tracking-wide text-slate-400">
              Created by Tanvir
            </span>
          </span>
        </Link>

        <nav
          ref={navRef}
          className="hidden items-center gap-6 md:flex"
          aria-label="Main navigation"
        >
          {PLAIN_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={linkCls(l.href)}>
              {l.label}
            </Link>
          ))}
          <Dropdown
            id="pdf"
            label="PDF Tools"
            href="/tools"
            grouped
            items={PDF_TOOLS.map((t) => ({
              href: t.href,
              label: t.title,
              text: t.text,
              icon: t.icon,
            }))}
          />
          <Dropdown
            id="templates"
            label="Templates"
            href="/templates"
            items={[
              {
                href: "/templates#cover-designs",
                label: "Cover Page Designs",
                text: "All 24 cover designs",
                icon: CoverIcon,
              },
              {
                href: "/templates#cv-templates",
                label: "CV Templates",
                text: "All 10 CV templates",
                icon: Briefcase,
              },
            ]}
          />
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/cover" className="btn-primary !px-4 !py-2">
            Start Building
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 md:hidden"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* ---------- Mobile menu ---------- */}
      {mobileOpen && (
        <nav
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
          aria-label="Mobile navigation"
        >
          {PLAIN_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-orange-50"
            >
              {l.label}
            </Link>
          ))}
          <button
            type="button"
            aria-expanded={mobilePdfOpen}
            onClick={() => setMobilePdfOpen((v) => !v)}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-orange-50"
          >
            PDF Tools
            <ChevronDown
              size={15}
              className={`transition-transform ${mobilePdfOpen ? "rotate-180" : ""}`}
            />
          </button>
          {mobilePdfOpen && (
            <div className="mb-1 ml-3 border-l-2 border-orange-200 pl-3">
              <Link
                href="/tools"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-brand-600 hover:bg-orange-50"
              >
                All PDF Tools →
              </Link>
              {PDF_TOOLS.map((t) => (
                <Link
                  key={t.href}
                  href={t.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-orange-50 hover:text-navy-950"
                >
                  {t.title}
                </Link>
              ))}
            </div>
          )}
          <Link
            href="/templates"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-orange-50"
          >
            Templates
          </Link>
        </nav>
      )}
    </header>
  );
}
