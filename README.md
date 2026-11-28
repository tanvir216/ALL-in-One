# VersityReport — Next.js সংস্করণ (Next.js Version)

> **VersityReport** — বিশ্ববিদ্যালয়ের ডকুমেন্ট বানানোর ফ্রি টুল: Cover Page, CV আর CGPA Calculator।
> **VersityReport** — free tools for university students: Cover Page Builder, CV Builder and CGPA Calculator.
> ১০০% ফ্রি • সাইন-আপ লাগে না • কোনো ওয়াটারমার্ক নেই • ডেটা ব্রাউজার ছাড়ে না।

---

## React সংস্করণের তুলনায় যা নতুন / What is new vs the React version

| বিষয়               | React (Vite) সংস্করণ             | এই Next.js সংস্করণ                                                                                                                                                                                                             |
| ------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Framework           | React + Vite, `react-router-dom` | **Next.js 14 App Router** (`.jsx`, JavaScript — TypeScript নয়)                                                                                                                                                                |
| Routing             | `src/App.jsx` + `<Routes>`       | ফোল্ডার-ভিত্তিক রুট: `src/app/page.jsx`, `cover/`, `cv/`, `cgpa/`                                                                                                                                                              |
| Cover ডিজাইন        | ১৮টি                             | **২৪টি** — নতুন: Ocean, Forest, Sunset, Mono, Gold, Blueprint                                                                                                                                                                  |
| CV টেমপ্লেট         | ৬টি                              | **১০টি** — নতুন: Elegant, Bold, Classic, Tech                                                                                                                                                                                  |
| Home পেজ            | Hero + টুল + ফিচার + FAQ         | আরও: **Template Gallery** (৫টি cover + ৫টি CV মিনি-প্রিভিউ, বাকিগুলো দেখতে "See all" → আলাদা **Templates** পেজ) ও **Full Control** সেকশন                                                                                       |
| Cover কাস্টমাইজ     | রঙ/ফন্ট/বর্ডার/প্যাটার্ন         | আরও: **লোগোর অবস্থান** (Top Center/Left/Right), **পেজ মার্জিন**, **Show/Hide টগল** (লোগো, ছবি, তারিখ, বিভাগ, সেমিস্টার, ডিভাইডার), গ্রুপ করা collapsible প্যানেল                                                               |
| CV কাস্টমাইজ        | রঙ/ফন্ট/ছবি                      | আরও: **সেকশন Show/Hide** (১১টি সেকশন), **Education/Experience উপরে-নিচে সরানো**, ছবির আকার স্লাইডার                                                                                                                            |
| CGPA                | GPA + সেমিস্টার                  | আরও: **প্রতি সেমিস্টারে Target GPA তুলনা** ও **Target CGPA প্ল্যানার** (আর কত পয়েন্ট লাগবে)                                                                                                                                   |
| Draft সংরক্ষণ       | ছিল না                           | **Save / Load / Clear Draft** — localStorage-এ, তিনটি বিল্ডারেই (পেজ খুললেই আগের ড্রাফট ফিরে আসে)                                                                                                                              |
| আইকন                | Emoji/অক্ষর                      | **lucide-react** আইকন                                                                                                                                                                                                          |
| Backend             | নেই                              | সবকিছু ক্লায়েন্ট-সাইড; ব্যাকএন্ড পরে যোগ করা যেতে পারে                                                                                                                                                                        |
| থিম / রঙ            | নীল (#2563eb)                    | **গাঢ় নেভি + কমলা** — নেভি `#0B1F3A`, কমলা `#F97316`, গ্রেডিয়েন্ট `#FF7A18 → #FFB020`, উষ্ণ অফ-হোয়াইট ব্যাকগ্রাউন্ড `#FFF8F1`; প্রাইমারি বাটন গ্রেডিয়েন্ট পিল, hover-এ উপরে ওঠে                                            |
| খালি ফর্ম / ক্রেডিট | বিল্ডারে নমুনা তথ্য ভরা থাকত     | **সব বিল্ডার খালি শুরু হয়** — কোনো নাম/বিশ্ববিদ্যালয়/তথ্য আগে থেকে লেখা থাকে না, প্রিভিউতে শুধু নিরপেক্ষ placeholder (যেমন “Your Name”) দেখায়; সাইটে শুধু এক জায়গায় ক্রেডিট আছে — হেডারে ও ফুটারে **“Created by Tanvir”** |
| SEO / শেয়ারিং      | একটাই `index.html`               | প্রতি পেজে Next.js metadata (`layout.jsx`)                                                                                                                                                                                     |

---

## চালানো / Run commands

```bash
npm install          # প্রথমবার — ডিপেন্ডেন্সি ইনস্টল
npm run dev          # ডেভ সার্ভার → http://localhost:3000
npm run build        # প্রোডাকশন বিল্ড (যাচাই করা হয়েছে ✅)
npm start            # বিল্ড করা সাইট চালানো → http://localhost:3000
```

পেজ: `/` (Home), `/cover` (Cover Page Builder), `/cv` (CV Builder), `/cgpa` (CGPA Calculator), `/tools` (PDF Tools), `/templates` (সব টেমপ্লেট)।

---

## ফোল্ডার গাইড / Folder guide

```
versity-report-nextjs/
├── package.json            # Next.js 14, React 18, Tailwind 3, lucide-react, html2canvas, jspdf
├── next.config.mjs         # Next.js সেটিংস
├── tailwind.config.js      # ব্র্যান্ড রঙ (নেভি #0B1F3A + কমলা #F97316) + ফন্ট
├── postcss.config.js
├── jsconfig.json           # "@/..." পাথ অ্যালিয়াস
├── README.md               # এই ফাইল
└── src/
    ├── app/
    │   ├── layout.jsx      # সব পেজের গায়ে Header + Footer + metadata
    │   ├── globals.css     # Tailwind + প্রিন্ট CSS (শুধু প্রিভিউ প্রিন্ট হয়)
    │   ├── page.jsx        # Home: Hero, টুল কার্ড, PDF Tools সেকশন, Template Gallery (৫টি করে + See More), ফিচার, Full Control, How it works, FAQ, CTA
    │   ├── templates/page.jsx  # Templates পেজ — সব ২৪টি cover ডিজাইন + সব ১০টি CV টেমপ্লেট, আলাদা সেকশনে
    │   ├── not-found.jsx   # ভুল URL-এ 404 পেজ
    │   ├── cover/page.jsx  # Cover Page Builder (client component)
    │   ├── cv/page.jsx     # CV Builder (client component)
    │   ├── cgpa/page.jsx   # CGPA Calculator (client component)
    │   ├── tools/page.jsx  # PDF Tools ইনডেক্স — সব টুলের কার্ড, ক্যাটাগরি অনুযায়ী সাজানো
    │   ├── tools/merge/page.jsx, split/, compress/, jpg-to-pdf/, pdf-to-jpg/, rotate/, watermark/, page-numbers/, organize/  # প্রথম ৯টি PDF টুল
    │   ├── tools/ppt-to-pdf/, pdf-to-pptx/, word-to-pptx/, word-to-pdf/, jpeg-to-pdf/, jpeg-to-word/  # ৬টি কনভার্সন টুল
    │   ├── tools/pdf-to-word/, pdf-to-excel/, excel-to-pdf/, pdf-to-markdown/, repair-pdf/, crop-pdf/, edit-pdf/, sign-pdf/, html-to-pdf/, scan-to-pdf/, ocr-pdf/, compare-pdf/, pdf-forms/  # আরও ১৩টি টুল
    ├── components/
    │   ├── Header.jsx      # উপরের নেভিগেশন (Next.js Link + usePathname)
    │   ├── Footer.jsx
    │   ├── FormControls.jsx  # Field, Pill, Collapsible, Toggle, Swatches (তিন বিল্ডারে ভাগ করা)
    │   ├── pdf/
    │   │   ├── pdfToolsMeta.js  # সব টুলের একটাই তালিকা (হোম + /tools + ন্যাভবার ড্রপডাউন এখান থেকে পড়ে) — ক্যাটাগরি সহ
    │   │   ├── FileDropzone.jsx # ড্র্যাগ-ড্রপ + ফাইল পিকার (সব PDF টুলে ভাগ করা)
    │   │   ├── ToolLayout.jsx   # টুল পেজের খোলস — শিরোনাম, ধাপ, এরর বাক্স
    │   ├── cover/
    │   │   ├── coverDesigns.js  # ২৪টি ডিজাইন + রঙ/ফন্ট/বর্ডার/প্যাটার্নের তালিকা
    │   │   └── CoverPreview.jsx # লাইভ A4 প্রিভিউ
    │   └── cv/
    │       ├── cvTemplates.js   # ১০টি টেমপ্লেট + সেকশনের তালিকা
    │       └── CvPreview.jsx    # লাইভ A4 প্রিভিউ
    └── lib/
        ├── config.js       # সাইট সেটিংস, draft-এর localStorage কী
        ├── pdf.js          # downloadPdf (html2canvas + jsPDF), readImageFile, save/load/clearDraft
        ├── pdfTools.js     # প্রথম ৯টি PDF টুলের লজিক — merge, split, compress, rotate, watermark, pageNumbers, organize, jpgToPdf, pdfToJpg
        ├── convertTools.js # কনভার্সন + বাকি টুলের লজিক — mammoth (Word), pptxgenjs, docx, xlsx, tesseract OCR, pdf.js টেক্সট
```

**কেন বিল্ডারগুলো `"use client"`?** কারণ ওরা ব্রাউজার API ব্যবহার করে: `localStorage`, `FileReader` (ছবি আপলোড), `html2canvas` (PDF)। Home পেজ সার্ভার কম্পোনেন্ট — শুধু FAQ অ্যাকর্ডিয়নের জন্য সেটা client।

---

## নতুন টেমপ্লেট / ডিজাইন যোগ করা / How to add a new template or design

**Cover ডিজাইন:** `src/components/cover/coverDesigns.js`-এ `COVER_DESIGNS`-এ একটা এন্ট্রি যোগ করুন —

```js
MyDesign: { pageClass: 'border-t-8', titleClass: 'font-serif', layout: 'classic', banner: false },
```

বিল্ডারের ডিজাইন তালিকা নিজে থেকেই আপডেট হবে। একদম নতুন চেহারা চাইলে `CoverPreview.jsx`-এ `layout` অনুযায়ী একটা শাখা যোগ করুন।

**CV টেমপ্লেট:** `src/components/cv/cvTemplates.js`-এ `CV_TEMPLATES`-এ এন্ট্রি যোগ করুন, তারপর `CvPreview.jsx`-এ সেই `layout`-এর রেন্ডারিং যোগ করুন (অথবা পুরনো কোনো layout পুনঃব্যবহার করুন)।

---

## নতুন কাস্টমাইজ অপশন যোগ করা / How to add a customization option

১. বিল্ডারের `DEFAULTS` অবজেক্টে নতুন ফিল্ডের ডিফল্ট মান দিন (যেমন `src/app/cover/page.jsx`)।
২. FormControls-এর `Field`/`Pill`/`Toggle` দিয়ে ফর্মে কন্ট্রোল যোগ করুন।
৩. `CoverPreview.jsx` বা `CvPreview.jsx`-এ সেই মানটি পড়ে স্টাইলে প্রয়োগ করুন।
৪. ড্রাফটে নতুন ফিল্ডটি নিজে থেকেই সংরক্ষিত হবে — `saveDraft` পুরো `data` অবজেক্টটি সেভ করে।

---

## পরে / Later

A backend can be added later if needed.

---

## PDF Tools — সব টুল / All tools (iLovePDF-ধাঁচে)

হোমপেজের **PDF Tools** সেকশন আর `/tools` পেজ থেকে সব টুল খোলা যায় — ক্যাটাগরি অনুযায়ী সাজানো: **Organize PDF, Optimize PDF, Convert PDF, Edit PDF**। মোট **২৮টি** টুল, সবই ফ্রি আর ১০০% ক্লায়েন্ট-সাইড — ফাইল ব্রাউজার ছাড়ে না, কোনো সার্ভারে আপলোড হয় না, সাইন-আপ লাগে না।

| টুল                | রুট                      | কী করে                                                                                      |
| ------------------ | ------------------------ | ------------------------------------------------------------------------------------------- |
| Merge PDF          | `/tools/merge`           | ২+ PDF একটায় জোড়া দেয়; তীর দিয়ে ক্রম বদলানো যায়                                        |
| Split PDF          | `/tools/split`           | রেঞ্জ (1-3, 5, 7-9) বা প্রতিটি পেজ আলাদা PDF করে; একাধিক হলে ZIP                            |
| Organize PDF       | `/tools/organize`        | পেজের থাম্বনেইল দেখে ক্রম বদলানো ও পেজ বাদ দেওয়া                                           |
| Rotate PDF         | `/tools/rotate`          | সব পেজ বা বেছে নেওয়া পেজ 90°/180°/270° ঘোরায়                                              |
| Page Numbers       | `/tools/page-numbers`    | অবস্থান (উপরে/নিচে, বাম/মাঝ/ডান), শুরুর নম্বর, ফন্ট সাইজ                                    |
| Crop PDF           | `/tools/crop-pdf`        | সব পেজ বা বেছে নেওয়া পেজের মার্জিন ছাঁটে (পয়েন্টে)                                        |
| Compress PDF       | `/tools/compress`        | অপ্রয়োজনীয় অংশ বাদ দিয়ে আবার সেভ করে; আগে/পরের সাইজ দেখায়                               |
| Repair PDF         | `/tools/repair-pdf`      | ক্ষতিগ্রস্ত PDF আবার তৈরি করে; কত পেজ উদ্ধার হলো জানায়                                     |
| JPG to PDF         | `/tools/jpg-to-pdf`      | JPG/PNG ছবি থেকে PDF; পেজ সাইজ, orientation, মার্জিন বেছে নেওয়া যায়                       |
| JPEG to PDF        | `/tools/jpeg-to-pdf`     | JPG to PDF-এরই আলাদা এন্ট্রি — **JPEG আর JPG একই ফরম্যাট**, একই টুল ব্যবহার করে             |
| PDF to JPG         | `/tools/pdf-to-jpg`      | প্রতি পেজ JPG হয়; একাধিক হলে ZIP; pdf.js ওয়ার্কার CDN থেকে লোড হয় (একবার ইন্টারনেট লাগে) |
| PDF to Word        | `/tools/pdf-to-word`     | PDF-এর লেখা .docx-এ নেয় (শুধু লেখা, লেআউট নয়)                                             |
| Word to PDF        | `/tools/word-to-pdf`     | .docx থেকে PDF; প্রিভিউ দেখিয়ে html2canvas দিয়ে PDF বানায়                                |
| PDF to PowerPoint  | `/tools/pdf-to-pptx`     | প্রতি PDF পেজ একটি ছবি-স্লাইড হয় (.pptx)                                                   |
| PowerPoint to PDF  | `/tools/ppt-to-pdf`      | .pptx-এর স্লাইডের লেখা PDF পেজ হয় (ডিজাইন থাকে না)                                         |
| Word to PowerPoint | `/tools/word-to-pptx`    | .docx-এর লেখা স্লাইড হয় (শিরোনামে নতুন স্লাইড)                                             |
| PDF to Excel       | `/tools/pdf-to-excel`    | PDF-এর লেখা .xlsx-এ যায় (পেজ + লেখা, প্রতি লাইন এক সারি)                                   |
| Excel to PDF       | `/tools/excel-to-pdf`    | .xlsx-এর শিটগুলো PDF-এ যায় (মান/লেখা থাকে)                                                 |
| JPEG to Word       | `/tools/jpeg-to-word`    | ছবির লেখা OCR করে .docx বানায় (tesseract.js, ইন্টারনেট একবার লাগে)                         |
| PDF to Markdown    | `/tools/pdf-to-markdown` | PDF-এর লেখা .md ফাইলে যায়                                                                  |
| HTML to PDF        | `/tools/html-to-pdf`     | পেস্ট করা HTML কোড থেকে PDF (URL দিয়ে নয়)                                                 |
| Edit PDF           | `/tools/edit-pdf`        | PDF পেজে নতুন লেখা যোগ করে (আগের লেখা বদলানো যায় না)                                       |
| Sign PDF           | `/tools/sign-pdf`        | ক্যানভাসে সই এঁকে বা ছবি আপলোড করে PDF-এ বসায় (সার্টিফায়েড e-সই নয়)                      |
| Watermark          | `/tools/watermark`       | লেখা, সাইজ, রঙ, স্বচ্ছতা, কোণ, অবস্থান (diagonal / centre / tiled)                          |
| OCR PDF            | `/tools/ocr-pdf`         | স্ক্যান করা PDF-এর প্রতি পেজ OCR করে .txt ডাউনলোড দেয়                                      |
| Compare PDF        | `/tools/compare-pdf`     | দুটি PDF-এর লেখা পাশাপাশি তুলনা করে, কোন লাইন বদলেছে দেখায়                                 |
| PDF Forms          | `/tools/pdf-forms`       | PDF-এর ফর্মের টেক্সট ফিল্ড পূরণ করে                                                         |
| Scan to PDF        | `/tools/scan-to-pdf`     | ক্যামেরায় ছবি তুলে বা ছবি আপলোড করে PDF বানায়                                             |

**সীমা / Limits — সৎভাবে:**

- **Compress:** ইতিমধ্যে অপ্টিমাইজ করা PDF খুব একটা ছোট নাও হতে পারে — UI-তে আগে/পরের সাইজ দেখানো হয়, 0% হলে সেটা বলা হয়।
- **Word / PowerPoint ↔ PDF:** নির্ভুল কনভার্সনের জন্য সার্ভার (LibreOffice / পেইড API) লাগে। ব্রাউজার সংস্করণ best-effort — লেখা থাকে, ডিজাইন/লেআউট/ফন্ট থাকে না। প্রতিটি টুলের পেজে এটা লেখা আছে।
- **PDF to PowerPoint:** প্রতি পেজ ছবি-স্লাইড হয় — সম্পাদনযোগ্য লেখা নয়।
- **JPEG to Word / OCR PDF:** নির্ভুলতা ছবির/স্ক্যানের মানের উপর নির্ভর করে; tesseract মডেল একবার ইন্টারনেট থেকে লোড হয়।
- **PDF to JPG / Organize থাম্বনেইল / OCR:** pdf.js ওয়ার্কার jsDelivr CDN থেকে লোড হয়, তাই এই টুলগুলোতে একবার ইন্টারনেট লাগে। বাকি টুলগুলো সম্পূর্ণ অফলাইনে চলে।

**নতুন PDF টুল যোগ করা / How to add a new PDF tool:**
১. `src/lib/pdfTools.js` বা `src/lib/convertTools.js`-এ লজিক ফাংশন লিখুন (pdf-lib / jsPDF / mammoth / pptxgenjs ব্যবহার করে)।
২. `src/app/tools/<নাম>/page.jsx` পেজ বানান — `ToolLayout` + `FileDropzone` ব্যবহার করুন।
৩. `src/components/pdf/pdfToolsMeta.js`-এর `PDF_TOOLS`-এ একটা এন্ট্রি যোগ করুন (ক্যাটাগরি সহ) — হোমপেজ, `/tools` ইনডেক্স আর ন্যাভবার ড্রপডাউন নিজে থেকেই আপডেট হবে।

---

## নোট / Notes

- PDF ডাউনলোড ব্রাউজারে হয় (html2canvas + jsPDF) — কোনো সার্ভার লাগে না, কোনো ওয়াটারমার্ক নেই।
- প্রিন্ট করলে শুধু প্রিভিউ পেজটি প্রিন্ট হয় (দেখুন `globals.css`-এর print নিয়ম)।
- ড্রাফট শুধু আপনার ব্রাউজারে থাকে — অন্য ডিভাইসে যাবে না। ব্যাকআপের জন্য PDF ডাউনলোড করে রাখুন।
