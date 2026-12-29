# VersityReport — University Document Builder

> **VersityReport** — বিশ্ববিদ্যালয়ের শিক্ষার্থীদের জন্য ফ্রি ডকুমেন্ট টুল।
> **VersityReport** — free document tools for university students.
> 100% free • No sign-up • No watermarks • Data never leaves your browser.

Live: https://all-in-one-eight-pied.vercel.app/

## Features

- **Cover Page Builder** — 24 designs, colours, fonts, borders, logo/photo
  upload, university presets (name + city; upload your own logo)
- **CV Builder** — 10 templates, live A4 preview, design PDF with a
  selectable text layer, plus a clean real-text **ATS PDF** that job
  portals can read. Long CVs continue on a second page with a warning —
  nothing is silently cut off
- **CGPA Calculator** — 4.00 scale, semester tracking, target planner,
  and a **retake / improvement** calculator
- **Group Assignment Cover** — member name + student ID table
- **Application Letter Builder** — leave, late submission, exam recheck,
  exam permission, recommendation and internship letters, in
  **English and Bangla**
- **Reference Generator** — APA 7th, MLA 9th and IEEE for books,
  websites and journal articles, with copy + PDF
- **Lab Report Builder** — cover page plus index table (experiment no,
  chapter, page, date, signature)
- **Attendance Calculator** — percentage, classes you must attend and
  can miss, with an editable required percentage (default 75%)
- **Grade Needed Calculator** — marks needed in the final from
  mid / quiz / attendance / assignment marks
- **Class Routine Maker** — weekly routine PDF plus exam countdown
- **Bangla / English toggle** for the site and student tools
- **PWA** — installable app with offline support (service worker)
- Drafts auto-save in your browser (localStorage) in every builder

> Note: the old PDF converter/utility tools were removed (vr3/vr4) —
> VersityReport now focuses on documents students actually submit.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm start
```

## Pages

`/` Home · `/cover` · `/cv` · `/cgpa` · `/templates` ·
`/application-letter` · `/reference-generator` · `/lab-report` ·
`/attendance-calculator` · `/grade-calculator` · `/class-routine` ·
`/group-cover`

## Tech

Next.js 14 (App Router, JavaScript), React 18, Tailwind CSS 3,
lucide-react, html2canvas + jsPDF. Everything runs client-side;
there is no backend and no account system. Text PDFs (ATS CV,
applications, references, routine) are generated as real selectable
text with jsPDF; the Bangla application PDF is rendered as an image
so conjunct letters stay correct, while copy gives real Bangla text.

Created by Tanvir.
