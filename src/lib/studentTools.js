// studentTools.js — pure logic for the vr5 student features.
// No browser APIs here, so every function can be unit-tested in Node.

// ---------- University presets (name + city only; logo is uploaded by
// the student — we never ship a fake or copied university logo) ----------
export const UNIVERSITIES = [
  { name: "Presidency University", city: "Dhaka, Bangladesh" },
  { name: "University of Dhaka", city: "Dhaka, Bangladesh" },
  { name: "Bangladesh University of Engineering and Technology (BUET)", city: "Dhaka, Bangladesh" },
  { name: "Jahangirnagar University", city: "Savar, Dhaka, Bangladesh" },
  { name: "North South University", city: "Dhaka, Bangladesh" },
  { name: "BRAC University", city: "Dhaka, Bangladesh" },
  { name: "American International University-Bangladesh (AIUB)", city: "Dhaka, Bangladesh" },
  { name: "Daffodil International University", city: "Dhaka, Bangladesh" },
  { name: "United International University (UIU)", city: "Dhaka, Bangladesh" },
  { name: "East West University", city: "Dhaka, Bangladesh" },
  { name: "University of Chittagong", city: "Chattogram, Bangladesh" },
  { name: "Rajshahi University of Engineering & Technology (RUET)", city: "Rajshahi, Bangladesh" },
  { name: "Khulna University of Engineering & Technology (KUET)", city: "Khulna, Bangladesh" },
  { name: "Chittagong University of Engineering & Technology (CUET)", city: "Chattogram, Bangladesh" },
  { name: "North Bengal International University", city: "Rajshahi, Bangladesh" },
];

// ---------- Application letter ----------
export const APPLICATION_TYPES = [
  { id: "leave", label: "Leave of Absence", subject: "Application for leave of absence" },
  { id: "late", label: "Late Submission", subject: "Application for late submission of assignment" },
  { id: "recheck", label: "Exam Paper Recheck", subject: "Application for rechecking of exam paper" },
  { id: "exam", label: "Exam Permission", subject: "Application for permission to sit for the examination" },
  { id: "recommendation", label: "Recommendation Letter", subject: "Request for a recommendation letter" },
  { id: "internship", label: "Internship", subject: "Application for internship opportunity" },
  { id: "custom", label: "Custom Application", subject: "Application" },
];

export function buildApplicationLetter(d) {
  const type = APPLICATION_TYPES.find((t) => t.id === d.type) || APPLICATION_TYPES[3];
  const subject = (d.subject || "").trim() || type.subject;
  const reason = (d.reason || "").trim();
  const bodyByType = {
    leave: `With due respect, I would like to inform you that I could not attend classes ${d.fromDate ? `from ${d.fromDate}` : ""}${d.toDate ? ` to ${d.toDate}` : ""}${reason ? ` because ${reason}` : ""}. I will collect the class notes from my classmates and complete any missed work as soon as possible.\n\nI therefore request you to kindly grant me leave for the mentioned period and excuse my absence.`,
    late: `With due respect, I could not submit my assignment${d.course ? ` for ${d.course}` : ""} within the deadline${reason ? ` because ${reason}` : ""}. The assignment is now complete and I am ready to submit it.\n\nI therefore request you to kindly accept my late submission. I will be careful to submit on time in the future.`,
    recheck: `With due respect, I would like to request a recheck of my exam paper${d.course ? ` for ${d.course}` : ""}. I believe my obtained marks may not reflect my answers properly${reason ? `, as ${reason}` : ""}.\n\nI therefore request you to kindly recheck my paper and inform me of the result.`,
    exam: `With due respect, I would like to request permission to sit for the examination${d.course ? ` of ${d.course}` : ""}${reason ? ` because ${reason}` : ""}. I have prepared for the exam and will follow all examination rules.

I therefore request you to kindly allow me to sit for the examination.`,
    recommendation: `With due respect, I am applying for ${reason || "higher studies / a job opportunity"} and I need a recommendation letter from you. As my teacher, you know my academic performance and character well, so your recommendation would be very valuable for me.

I therefore request you to kindly provide me with a recommendation letter at your convenience.`,
    internship: `With due respect, I would like to apply for an internship opportunity${reason ? ` because ${reason}` : ""}. I am eager to apply my academic knowledge in a practical environment and learn from experienced professionals.

I therefore request you to kindly consider my application for the internship.`,
    custom: reason || "With due respect, I would like to bring the following matter to your kind attention.",
  };
  const lines = [
    d.date ? `Date: ${d.date}` : "",
    "To",
    d.recipientTitle || "The Head of the Department",
    d.department ? `Department of ${d.department}` : "",
    d.university || "",
    "",
    `Subject: ${subject}.`,
    "",
    "Dear Sir/Madam,",
    "",
    bodyByType[d.type] || bodyByType.custom,
    "",
    "Thank you for your kind consideration.",
    "",
    "Sincerely yours,",
    d.studentName || "Your Name",
    d.studentId ? `Student ID: ${d.studentId}` : "",
    d.section ? `Section: ${d.section}` : "",
    d.department ? `Department of ${d.department}` : "",
    d.university || "",
  ];
  return lines.filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n").trim();
}

// ---------- Reference generator (APA 7th / MLA 9th, simplified) ----------
function clean(s) {
  return (s || "").trim().replace(/\s+/g, " ");
}
function ensurePeriod(s) {
  s = clean(s);
  return s && !/[.!?]$/.test(s) ? `${s}.` : s;
}
function apaAuthors(authors) {
  // Input: "Rahman, A.; Karim, S." or "A. Rahman, S. Karim" — keep simple:
  // split on ; or " and ", format "Last, F." when a comma is present.
  const parts = clean(authors).split(/\s*;\s*|\s+and\s+/).filter(Boolean);
  const formatted = parts.map((p) => {
    if (p.includes(",")) return p;
    const words = p.split(" ");
    if (words.length < 2) return p;
    const last = words[words.length - 1];
    const initials = words.slice(0, -1).map((w) => `${w[0].toUpperCase()}.`).join(" ");
    return `${last}, ${initials}`;
  });
  if (formatted.length <= 1) return formatted.join("");
  return `${formatted.slice(0, -1).join(", ")}, & ${formatted[formatted.length - 1]}`;
}
function mlaAuthors(authors) {
  const parts = clean(authors).split(/\s*;\s*|\s+and\s+/).filter(Boolean);
  if (!parts.length) return "";
  const first = parts[0].includes(",")
    ? parts[0]
    : (() => {
        const w = parts[0].split(" ");
        return w.length < 2 ? parts[0] : `${w[w.length - 1]}, ${w.slice(0, -1).join(" ")}`;
      })();
  if (parts.length === 1) return first;
  if (parts.length === 2) return `${first}, and ${parts[1]}`;
  return `${first}, et al.`;
}

export function formatReference(ref, style = "APA") {
  const authors = clean(ref.authors);
  const year = clean(ref.year) || "n.d.";
  const title = clean(ref.title);
  if (style === "MLA") {
    const a = mlaAuthors(authors);
    if (ref.kind === "website") {
      return [a && ensurePeriod(a), title && `"${title}."`, clean(ref.siteName) && `${clean(ref.siteName)},`, clean(ref.date) && `${clean(ref.date)},`, clean(ref.url) && `${clean(ref.url)}.`]
        .filter(Boolean).join(" ");
    }
    if (ref.kind === "journal") {
      return [a && ensurePeriod(a), title && `"${title}."`, clean(ref.journal) && `${clean(ref.journal)},`, clean(ref.volume) && `vol. ${clean(ref.volume)},`, clean(ref.issue) && `no. ${clean(ref.issue)},`, year !== "n.d." && `${year},`, clean(ref.pages) && `pp. ${clean(ref.pages)}.`]
        .filter(Boolean).join(" ");
    }
    return [a && ensurePeriod(a), title && `${title}.`, clean(ref.publisher) && `${clean(ref.publisher)},`, year !== "n.d." && `${year}.`]
      .filter(Boolean).join(" ");
  }
  // APA
  const a = apaAuthors(authors);
  if (ref.kind === "website") {
    return [a && ensurePeriod(a), `(${year}).`, title && ensurePeriod(title), clean(ref.siteName) && ensurePeriod(clean(ref.siteName)), clean(ref.url)]
      .filter(Boolean).join(" ");
  }
  if (ref.kind === "journal") {
    const vol = clean(ref.volume);
    const issue = clean(ref.issue);
    return [a && ensurePeriod(a), `(${year}).`, title && ensurePeriod(title),
      clean(ref.journal) && `${clean(ref.journal)}${vol ? `, ${vol}` : ""}${issue ? `(${issue})` : ""}${clean(ref.pages) ? `, ${clean(ref.pages)}` : ""}.`,
      clean(ref.doi) && `https://doi.org/${clean(ref.doi).replace(/^https?:\/\/doi\.org\//, "")}`]
      .filter(Boolean).join(" ");
  }
  return [a && ensurePeriod(a), `(${year}).`, title && ensurePeriod(title), clean(ref.publisher) && ensurePeriod(clean(ref.publisher))]
    .filter(Boolean).join(" ");
}

// ---------- Attendance ----------
export function attendanceResult({ attended, total, remaining, required = 75 }) {
  const a = Number(attended) || 0;
  const t = Number(total) || 0;
  const r = Number(remaining) || 0;
  const req = Number(required) || 75;
  const percent = t > 0 ? (a / t) * 100 : 0;
  const finalTotal = t + r;
  // Classes still needed so that (a + x) / finalTotal >= req%
  const neededTotal = Math.ceil((req / 100) * finalTotal);
  const mustAttend = Math.max(0, Math.min(r, neededTotal - a));
  const canMiss = Math.max(0, r - mustAttend);
  const impossible = a + r < neededTotal;
  // If no classes remain: how many more consecutive classes to reach req%
  let attendStreak = 0;
  if (r === 0 && percent < req) {
    // (a+x)/(t+x) >= req/100  ->  x >= (req*t/100 - a) / (1 - req/100)
    attendStreak = Math.ceil(((req / 100) * t - a) / (1 - req / 100));
  }
  return { percent, mustAttend, canMiss, impossible, attendStreak, finalTotal };
}

// ---------- Grade needed ----------
export function gradeNeeded({ currentMarks, currentWeight, targetPercent }) {
  const cm = Number(currentMarks) || 0; // marks obtained so far (out of currentWeight)
  const cw = Number(currentWeight) || 0; // weight already completed, e.g. 60
  const target = Number(targetPercent) || 0; // target total %, e.g. 80 for A
  const remainingWeight = Math.max(0, 100 - cw);
  const needed = target - cm; // marks needed from the remaining part
  const neededPercent = remainingWeight > 0 ? (needed / remainingWeight) * 100 : 0;
  return {
    remainingWeight,
    neededMarks: Math.max(0, needed),
    neededPercent,
    alreadySecured: needed <= 0,
    impossible: needed > remainingWeight,
  };
}

export const GRADE_TARGETS = [
  { grade: "A+", percent: 80 },
  { grade: "A", percent: 75 },
  { grade: "A-", percent: 70 },
  { grade: "B+", percent: 65 },
  { grade: "B", percent: 60 },
  { grade: "B-", percent: 55 },
  { grade: "C+", percent: 50 },
  { grade: "C", percent: 45 },
  { grade: "D", percent: 40 },
];

// ---------- CV plain-text lines (ATS) ----------
export function buildCvTextLines(data) {
  const show = data.show || {};
  const lines = [];
  const push = (s) => { if (clean(s)) lines.push(clean(s)); };
  push(data.name || "Your Name");
  push(data.title);
  push([data.email, data.phone, data.address].filter(Boolean).join(" | "));
  push([data.github, data.linkedin, data.portfolio].filter(Boolean).join(" | "));
  const section = (title, body) => {
    const items = (Array.isArray(body) ? body : [body]).map(clean).filter(Boolean);
    if (!items.length) return;
    lines.push("", title.toUpperCase(), ...items);
  };
  if (show.summary !== false) section("Summary", data.summary);
  if (show.objective !== false) section("Objective", data.objective);
  if (show.education !== false)
    section("Education", (data.education || []).map((e) =>
      [e.degree, e.institution, e.year, e.result].filter(Boolean).join(" — ")));
  if (show.experience !== false)
    section("Experience", (data.experience || []).flatMap((e) => [
      [e.role, e.company, e.duration].filter(Boolean).join(" — "),
      e.description,
    ]));
  if (show.skills !== false) section("Skills", data.skills);
  if (show.projects !== false) section("Projects", data.projects);
  if (show.certifications !== false) section("Certifications", data.certifications);
  if (show.languages !== false) section("Languages", data.languages);
  if (show.awards !== false) section("Awards", data.awards);
  if (show.hobbies !== false) section("Hobbies", data.hobbies);
  if (show.reference !== false) section("Reference", data.reference);
  return lines;
}

// ---------- Bangla application letter ----------
export const APPLICATION_TYPES_BN = {
  leave: "ছুটির আবেদন",
  late: "দেরিতে জমা দেওয়ার আবেদন",
  recheck: "খাতা পুনঃনিরীক্ষণের আবেদন",
  exam: "পরীক্ষায় অংশগ্রহণের অনুমতির আবেদন",
  recommendation: "সুপারিশপত্রের আবেদন",
  internship: "ইন্টার্নশিপের আবেদন",
  custom: "আবেদন",
};
export function buildApplicationLetterBn(d) {
  const subject = (d.subject || "").trim() || APPLICATION_TYPES_BN[d.type] || "আবেদন";
  const reason = (d.reason || "").trim();
  const body = {
    leave: `বিনীত নিবেদন এই যে, ${reason || "অসুস্থতার কারণে"} আমি ${d.fromDate || ""} থেকে ${d.toDate || ""} পর্যন্ত ক্লাসে উপস্থিত থাকতে পারিনি। সহপাঠীদের কাছ থেকে ক্লাসের নোট সংগ্রহ করে বাদ পড়া কাজ দ্রুত শেষ করব।\n\nঅতএব, উক্ত সময়ের জন্য আমাকে ছুটি মঞ্জুর করে বাধিত করবেন।`,
    late: `বিনীত নিবেদন এই যে, ${reason || "অনিবার্য কারণে"} আমি নির্ধারিত সময়ে অ্যাসাইনমেন্ট জমা দিতে পারিনি। অ্যাসাইনমেন্টটি এখন সম্পূর্ণ তৈরি।\n\nঅতএব, দেরিতে জমা দেওয়ার অনুমতি দিয়ে বাধিত করবেন। ভবিষ্যতে সময়মতো জমা দেওয়ার ব্যাপারে সতর্ক থাকব।`,
    recheck: `বিনীত নিবেদন এই যে, আমার পরীক্ষার খাতাটি পুনঃনিরীক্ষণ করার জন্য অনুরোধ করছি। ${reason || "আমার মনে হয় প্রাপ্ত নম্বর আমার উত্তর অনুযায়ী হয়নি।"}\n\nঅতএব, খাতাটি পুনঃনিরীক্ষণ করে ফলাফল জানালে কৃতজ্ঞ থাকব।`,
    exam: `বিনীত নিবেদন এই যে, ${reason || "বিশেষ কারণে"} আমি পরীক্ষায় অংশগ্রহণের অনুমতি প্রার্থনা করছি। পরীক্ষার সব নিয়ম মেনে চলব।\n\nঅতএব, পরীক্ষায় অংশগ্রহণের অনুমতি দিয়ে বাধিত করবেন।`,
    recommendation: `বিনীত নিবেদন এই যে, ${reason || "উচ্চশিক্ষা/চাকরির আবেদনের"} জন্য আমার একটি সুপারিশপত্র প্রয়োজন। আমার শিক্ষক হিসেবে আপনি আমার পড়াশোনা ও চরিত্র সম্পর্কে ভালোভাবে জানেন, তাই আপনার সুপারিশ আমার জন্য অত্যন্ত মূল্যবান।\n\nঅতএব, আপনার সুবিধামতো সময়ে একটি সুপারিশপত্র দিলে কৃতজ্ঞ থাকব।`,
    internship: `বিনীত নিবেদন এই যে, আমি ইন্টার্নশিপের সুযোগের জন্য আবেদন করছি। ${reason || "বাস্তব কাজের পরিবেশে শেখার আগ্রহ থেকে"} আমি এই সুযোগটি নিতে চাই।\n\nঅতএব, আমার আবেদনটি বিবেচনা করলে কৃতজ্ঞ থাকব।`,
    custom: reason || "বিনীত নিবেদন এই যে, নিচের বিষয়টি আপনার সদয় দৃষ্টি আকর্ষণ করছি।",
  };
  return [
    d.date ? `তারিখ: ${d.date}` : "",
    "বরাবর",
    d.recipientTitleBn || "বিভাগীয় প্রধান",
    d.department ? `${d.department} বিভাগ` : "",
    d.university || "",
    "",
    `বিষয়: ${subject}।`,
    "",
    "জনাব,",
    "",
    body[d.type] || body.custom,
    "",
    "আপনার সদয় বিবেচনার জন্য ধন্যবাদ।",
    "",
    "বিনীত,",
    d.studentName || "আপনার নাম",
    d.studentId ? `শিক্ষার্থী আইডি: ${d.studentId}` : "",
    d.section ? `সেকশন: ${d.section}` : "",
    d.department ? `${d.department} বিভাগ` : "",
    d.university || "",
  ].filter((l,i,a)=>l!==""||a[i-1]!=="").join("\n").trim();
}

// ---------- IEEE reference ----------
export function formatReferenceIeee(ref, index = 1) {
  const a = clean(ref.authors);
  const year = clean(ref.year);
  const title = clean(ref.title);
  let body = "";
  if (ref.kind === "website") {
    body = [a && `${a},`, title && `"${title},"`, clean(ref.siteName) && `${clean(ref.siteName)},`, year && `${year}.`, clean(ref.url) && `[Online]. Available: ${clean(ref.url)}`].filter(Boolean).join(" ");
  } else if (ref.kind === "journal") {
    body = [a && `${a},`, title && `"${title},"`, clean(ref.journal) && `${clean(ref.journal)},`, clean(ref.volume) && `vol. ${clean(ref.volume)},`, clean(ref.issue) && `no. ${clean(ref.issue)},`, clean(ref.pages) && `pp. ${clean(ref.pages)},`, year && `${year}.`, clean(ref.doi) && `doi: ${clean(ref.doi)}.`].filter(Boolean).join(" ");
  } else {
    body = [a && `${a},`, title && `${title}.`, clean(ref.publisher) && `${clean(ref.publisher)},`, year && `${year}.`].filter(Boolean).join(" ");
  }
  return `[${index}] ${body}`.trim();
}

// ---------- CGPA retake / improvement ----------
// Policy note: many BD universities replace the old grade with the retake
// grade (sometimes capped). We calculate the replace-policy result and
// say so in the UI; the student checks their own university rule.
export function retakeResult({ currentCgpa, totalCredits, courseCredit, oldGrade, newGrade }) {
  const cgpa = Number(currentCgpa) || 0;
  const credits = Number(totalCredits) || 0;
  const cc = Number(courseCredit) || 0;
  const oldG = Number(oldGrade) || 0;
  const newG = Number(newGrade) || 0;
  if (!credits || !cc) return null;
  const points = cgpa * credits - oldG * cc + newG * cc;
  const newCgpa = points / credits;
  return { newCgpa, change: newCgpa - cgpa };
}

// ---------- Exam countdown ----------
export function daysUntil(dateStr, now = new Date()) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - start) / 86400000);
}
