"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Zap,
  Palette,
  FileDown,
  Lock,
  Smartphone,
  BadgeCheck,
  FileText,
  Briefcase,
  Calculator,
  Check,
  Sparkles,
  ArrowRight,
  SlidersHorizontal,
  Type,
  PaintBucket,
  Image as ImageIcon,
  Ruler,
  Droplets,
  ShieldCheck,
  Mail,
  BookMarked,
  FlaskConical,
  CalendarCheck,
  Target,
  CalendarDays,
  Users,
} from "lucide-react";
import { useLanguage } from "../components/LanguageProvider.jsx";
import { STUDENT_TOOL_LINKS } from "../lib/i18n.js";
import { DESIGN_NAMES } from "../components/cover/coverDesigns.js";
import { CV_TEMPLATE_NAMES } from "../components/cv/cvTemplates.js";
import { CoverMini, CvMini } from "../components/TemplateCards.jsx";

const TOOLS = [
  {
    href: "/cover",
    icon: FileText,
    title: "Cover Page Builder",
    text: "Design beautiful assignment and lab report cover pages with 24 professional templates, custom colors, and university logos.",
    bullets: [
      "24 professional templates",
      "Custom colors & fonts",
      "University logo upload",
    ],
    cta: "Create Cover Page",
    preview: (
      <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
        <p className="text-[11px] font-bold tracking-wide text-slate-800">
          UNIVERSITY NAME
        </p>
        <p className="text-[10px] text-slate-500">Department Name</p>
        <p className="mt-1 text-[10px] font-semibold tracking-widest text-brand-500">
          ASSIGNMENT
        </p>
        <p className="text-xs font-bold text-slate-800">Course Title</p>
      </div>
    ),
  },
  {
    href: "/cv",
    icon: Briefcase,
    title: "CV Builder",
    text: "Build a job-ready CV with 10 modern templates, 15+ sections, and live preview. Perfect for internships and job applications.",
    bullets: [
      "10 modern templates",
      "15+ customizable sections",
      "Live preview & PDF export",
    ],
    cta: "Build Your CV",
    preview: (
      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <p className="text-xs font-bold text-slate-800">Your Name</p>
        <p className="text-[10px] text-slate-500">Your Professional Title</p>
        <p className="mt-1 text-[10px] text-slate-600">
          Skills: Your top skills
        </p>
      </div>
    ),
  },
  {
    href: "/cgpa",
    icon: Calculator,
    title: "CGPA Calculator",
    text: "Calculate your CGPA instantly with our 4.00 scale calculator. Track semester-wise GPA, set a target CGPA, and generate printable reports.",
    bullets: [
      "4.00 grading scale",
      "Semester-wise tracking",
      "Target CGPA planner",
    ],
    cta: "Calculate CGPA",
    preview: (
      <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
        <p className="text-[10px] font-semibold tracking-widest text-slate-500">
          YOUR CGPA
        </p>
        <p className="text-xl font-bold text-brand-500">3.75</p>
        <p className="text-[10px] text-slate-500">
          Your semesters · Your credits · 4.00 scale
        </p>
      </div>
    ),
  },
];

const FEATURES = [
  {
    icon: Zap,
    title: "Lightning Fast",
    text: "Create professional documents in under 2 minutes. No learning curve, no complicated settings.",
  },
  {
    icon: Palette,
    title: "Beautiful Templates",
    text: "Choose from 24 professionally designed templates. Every template is print-ready and looks great.",
  },
  {
    icon: FileDown,
    title: "Instant PDF Export",
    text: "Download high-quality PDFs instantly. Perfect for printing or submitting online.",
  },
  {
    icon: Lock,
    title: "100% Private",
    text: "Your data never leaves your browser. No accounts, no tracking, no data collection.",
  },
  {
    icon: Smartphone,
    title: "Works Everywhere",
    text: "Fully responsive design works perfectly on your phone, tablet, or desktop.",
  },
  {
    icon: BadgeCheck,
    title: "Completely Free",
    text: "Every feature is free forever. No hidden costs, no watermarks.",
  },
];

const FAQS = [
  {
    q: "Is VersityReport really free?",
    a: "Yes — VersityReport is completely free to use. No sign-up required, no hidden fees, and no watermarks on your exports.",
  },
  {
    q: "Is my data safe?",
    a: "Absolutely. Everything you type stays in your browser (and in localStorage drafts only on your own device). Nothing is ever sent to a server, so your personal information is completely private.",
  },
  {
    q: "Can I use it on my phone?",
    a: "Yes! The whole app is fully responsive, so you can create documents on your phone, tablet, or desktop.",
  },
  {
    q: "What format will my document be in?",
    a: "Your documents are exported as a crisp, high-resolution PDF — ready to print or submit online.",
  },
  {
    q: "Will my work be saved?",
    a: "Yes — use Save Draft in each builder and your work is stored in your browser (localStorage), so it survives a reload. Download your documents often to keep backups.",
  },
];

const STATS = [
  { value: "24", label: "Cover Templates" },
  { value: "10", label: "CV Templates" },
  { value: "10", label: "Free Student Tools" },
  { value: "100%", label: "Free Forever" },
];

const CONTROLS = [
  {
    icon: PaintBucket,
    title: "Colours",
    text: "12 accent colours + custom picker, 9 background colours.",
  },
  {
    icon: Type,
    title: "Fonts & Sizes",
    text: "12 cover fonts, 8+ CV fonts, 4 sizes, italic / bold styles.",
  },
  {
    icon: Ruler,
    title: "Page & Spacing",
    text: "A4 / Letter / Legal / A3 / A5, narrow–wide margins, line spacing.",
  },
  {
    icon: SlidersHorizontal,
    title: "Borders & Patterns",
    text: "8 border styles, dots / grid / diagonal / gradient backgrounds.",
  },
  {
    icon: ImageIcon,
    title: "Logo & Photo",
    text: "Upload a logo or photo, resize it, move it, round or square.",
  },
  {
    icon: Droplets,
    title: "Watermark",
    text: "Add your own watermark text across the page.",
  },
  {
    icon: ShieldCheck,
    title: "Show / Hide",
    text: "Switch any section on or off — date, department, semester, photo, logo.",
  },
  {
    icon: Sparkles,
    title: "Live Preview",
    text: "Every change updates the A4 preview instantly — what you see is the PDF.",
  },
];

const STUDENT_CARDS = {
  application: { icon: Mail, text: "Leave, late submission, recheck, recommendation and internship letters in English and Bangla." },
  reference: { icon: BookMarked, text: "APA, MLA and IEEE references for books, websites and journal articles." },
  labReport: { icon: FlaskConical, text: "Lab cover page plus an index table with experiment, date and signature columns." },
  attendance: { icon: CalendarCheck, text: "Your attendance percentage and how many classes you can still miss." },
  gradeNeeded: { icon: Target, text: "Marks needed in the final exam for your target grade, from mid, quiz and attendance." },
  routine: { icon: CalendarDays, text: "Weekly class routine PDF with an exam countdown." },
  groupCover: { icon: Users, text: "Group assignment cover with a member name and ID table." },
};

export default function Home() {
  const [openFaq, setOpenFaq] = useState(null);
  const { t } = useLanguage();

  return (
    <main>
      {/* ---------- HERO ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-4 py-1 text-xs font-semibold text-brand-600">
          <Sparkles size={13} /> {t.heroBadge}
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl font-display text-4xl font-bold leading-tight text-navy-950 sm:text-5xl">
          {t.heroTitleA}{" "}
          <span className="bg-gradient-to-r from-orange-500 via-amber-400 to-orange-600 bg-clip-text text-transparent">
            {t.heroTitleB}
          </span>{" "}
          {t.heroTitleC}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-slate-600">
{t.heroText}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/cover" className="btn-primary">
            {t.startCover} <ArrowRight size={16} />
          </Link>
          <Link
            href="/cv"
            className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:border-brand-500 hover:text-brand-500"
          >
            {t.buildCv}
          </Link>
        </div>
        <p className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Check size={13} className="text-emerald-500" /> {t.noSignup}
          </span>
          <span className="inline-flex items-center gap-1">
            <Check size={13} className="text-emerald-500" /> {t.freeForever}
          </span>
          <span className="inline-flex items-center gap-1">
<Check size={13} className="text-emerald-500" /> {t.instantPdf}
          </span>
        </p>

        <div className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <p className="bg-gradient-to-r from-orange-500 to-amber-400 bg-clip-text text-2xl font-bold text-transparent">
                {s.value}
              </p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- TOOLS ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-center font-display text-3xl font-bold text-navy-950">
          {t.everything}
        </h2>
        <p className="mt-2 text-center text-slate-600">{t.everythingText}</p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {TOOLS.map((t) => (
            <article
              key={t.title}
              className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 text-brand-500">
                <t.icon size={22} />
              </span>
              <h3 className="mt-4 text-lg font-bold text-navy-950">
                {t.title}
              </h3>
              <p className="mt-1 flex-1 text-sm text-slate-600">{t.text}</p>
              <ul className="mt-3 space-y-1 text-sm text-slate-600">
                {t.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-1.5">
                    <Check size={14} className="text-emerald-500" /> {b}
                  </li>
                ))}
              </ul>
              <div className="mt-4">{t.preview}</div>
              <Link
                href={t.href}
                className="mt-4 inline-flex items-center gap-1 font-semibold text-brand-500 hover:text-brand-600"
              >
                {t.cta} <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- STUDENT TOOLS ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-center font-display text-3xl font-bold text-navy-950">
          {t.studentSection}
        </h2>
        <p className="mt-2 text-center text-slate-600">{t.studentSectionText}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STUDENT_TOOL_LINKS.map((l) => {
            const card = STUDENT_CARDS[l.key];
            const Icon = card.icon;
            return (
              <Link
                key={l.href}
                href={l.href}
                className="group rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 text-brand-500">
                  <Icon size={22} />
                </span>
                <h3 className="mt-3 font-bold text-navy-950">{t[l.key]}</h3>
                <p className="mt-1 text-sm text-slate-600">{card.text}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-500">
                  {t.openTool} <ArrowRight size={14} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ---------- TEMPLATE GALLERY (NEW) ---------- */}
      <section id="templates" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center font-display text-3xl font-bold text-navy-950">
            Template Gallery
          </h2>
          <p className="mt-2 text-center text-slate-600">
            A peek at the designs waiting for you — click any card to open its
            builder.
          </p>
          <h3 id="cover-designs" className="mt-10 font-bold text-navy-950">
            Cover Page Designs ({DESIGN_NAMES.length})
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {DESIGN_NAMES.slice(0, 5).map((name, i) => (
              <CoverMini key={name} name={name} i={i} />
            ))}
          </div>
          <div className="mt-5 text-center">
            <Link href="/templates#cover-designs" className="btn-primary">
              See all {DESIGN_NAMES.length} designs →
            </Link>
          </div>
          <h3 id="cv-templates" className="mt-10 font-bold text-navy-950">
            CV Templates ({CV_TEMPLATE_NAMES.length})
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {CV_TEMPLATE_NAMES.slice(0, 5).map((name, i) => (
              <CvMini key={name} name={name} i={i} />
            ))}
          </div>
          <div className="mt-5 text-center">
            <Link href="/templates#cv-templates" className="btn-primary">
              See all {CV_TEMPLATE_NAMES.length} templates →
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- FEATURES ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center font-display text-3xl font-bold text-navy-950">
          Why Students Love VersityReport
        </h2>
        <p className="mt-2 text-center text-slate-600">
          Built by students, for students. Every feature is designed to save you
          time and help you create documents that stand out.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-brand-500">
                <f.icon size={22} />
              </span>
              <h3 className="mt-3 font-bold text-navy-950">{f.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- FULL CONTROL (NEW) ---------- */}
      <section className="bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center font-display text-3xl font-bold text-navy-950">
            Full Control Over Every Detail
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-slate-600">
            No locked templates. Change colours, fonts, sizes, spacing, borders,
            backgrounds, patterns, watermark, logo and photo, page size — and
            switch any section on or off. The A4 preview updates live.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CONTROLS.map((c) => (
              <div
                key={c.title}
                className="rounded-3xl border border-white bg-white/80 p-5 shadow-sm backdrop-blur"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 text-white">
                  <c.icon size={19} />
                </span>
                <h3 className="mt-3 font-bold text-navy-950">{c.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{c.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/cover" className="btn-primary">
              Try the Cover Builder →
            </Link>
            <Link
              href="/cv"
              className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:border-brand-500"
            >
              Try the CV Builder →
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- HOW IT WORKS ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center font-display text-3xl font-bold text-navy-950">
          How It Works
        </h2>
        <p className="mt-2 text-center text-slate-600">
          Three simple steps to your perfect document
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              n: "1",
              title: "Choose Your Tool",
              text: "Pick from cover, CV, CGPA, applications, references, routines and more.",
            },
            {
              n: "2",
              title: "Fill in Your Details",
              text: "Enter your information and watch the live preview update instantly.",
            },
            {
              n: "3",
              title: "Download & Print",
              text: "Export your document as a high-quality PDF, ready to submit or print.",
            },
          ].map((s) => (
            <div
              key={s.n}
              className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm"
            >
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-amber-400 font-bold text-white">
                {s.n}
              </span>
              <h3 className="mt-3 font-bold text-navy-950">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="mx-auto max-w-3xl px-4 pb-16">
        <h2 className="text-center font-display text-3xl font-bold text-navy-950">
          Frequently Asked Questions
        </h2>
        <p className="mt-2 text-center text-slate-600">
          Everything you need to know about VersityReport
        </p>
        <div className="mt-8 space-y-3">
          {FAQS.map((f, i) => (
            <div
              key={f.q}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="flex w-full items-center justify-between px-5 py-4 text-left font-semibold text-navy-950"
              >
                {f.q}
                <span className="text-brand-500">
                  {openFaq === i ? "−" : "+"}
                </span>
              </button>
              {openFaq === i && (
                <p className="border-t border-slate-100 px-5 py-4 text-sm text-slate-600">
                  {f.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ---------- FINAL CTA ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-3xl bg-gradient-to-r from-navy-950 via-navy-700 to-navy-900 px-6 py-12 text-center text-white shadow-xl">
          <h2 className="font-display text-3xl font-bold">
            Ready to Create Your Perfect Document?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-orange-100">
            Make your cover page, CV, applications and routine easier with VersityReport for your
            university documents.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/cover"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-600"
            >
              Start Cover Page
            </Link>
            <Link
              href="/cv"
              className="rounded-full border border-white/60 px-6 py-3 text-sm font-semibold text-white"
            >
              Build Your CV
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
