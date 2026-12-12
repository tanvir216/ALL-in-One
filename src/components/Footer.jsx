// Footer.jsx — footer shown on every page (in layout.jsx).
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-navy-950">
            Versity<span className="text-brand-500">Report</span>
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Free tools for university students to create beautiful documents.
          </p>
        </div>
        <div>
          <p className="font-semibold text-navy-950">Tools</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-500">
            <li>
              <Link className="hover:text-brand-500" href="/cover">
                Cover Page Builder
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-500" href="/cv">
                CV Builder
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-500" href="/cgpa">
                CGPA Calculator
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-500" href="/tools">
                PDF Tools (Merge, Split, Compress…)
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-navy-950">Quick Links</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-500">
            <li>
              <Link className="hover:text-brand-500" href="/">
                Home
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-500" href="/templates">
                Templates
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-500" href="/cover">
                Cover Page
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-500" href="/cv">
                CV Builder
              </Link>
            </li>
            <li>
              <Link className="hover:text-brand-500" href="/cgpa">
                CGPA Calculator
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-slate-200 py-4 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} VersityReport • Created by Tanvir. Made
        with love for students.
      </p>
    </footer>
  );
}
