// textPdf.js — real text PDFs (selectable / extractable), unlike the
// html2canvas image export. Used by the student tools and the ATS CV.
import { jsPDF } from "jspdf";

const NAVY = [11, 31, 58];
const ORANGE = [249, 115, 22];

/**
 * Download a clean A4 text PDF.
 * sections: [{ heading?: string, lines: string[] }]
 * Bengali note: jsPDF's built-in fonts are Latin-only, so Bengali text
 * is kept in the on-screen preview / copy text; the PDF uses the same
 * text for Latin content. (Honest limit, shown in the UI where relevant.)
 */
export function downloadTextPdf({ fileName, title, subtitle, sections }) {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = 210;
  const margin = 18;
  const width = pageW - margin * 2;
  let y = 18;
  const ensure = (h) => {
    if (y + h > 282) {
      pdf.addPage();
      y = 18;
    }
  };
  if (title) {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(17);
    pdf.setTextColor(...NAVY);
    const titleLines = pdf.splitTextToSize(title, width);
    ensure(titleLines.length * 7 + 4);
    pdf.text(titleLines, margin, y);
    y += titleLines.length * 7;
    pdf.setDrawColor(...ORANGE);
    pdf.setLineWidth(0.8);
    pdf.line(margin, y, margin + 28, y);
    y += 6;
  }
  if (subtitle) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10.5);
    pdf.setTextColor(90, 90, 90);
    const sub = pdf.splitTextToSize(subtitle, width);
    ensure(sub.length * 5 + 3);
    pdf.text(sub, margin, y);
    y += sub.length * 5 + 3;
  }
  for (const section of sections || []) {
    if (section.heading) {
      ensure(10);
      y += 3;
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(12);
      pdf.setTextColor(...NAVY);
      pdf.text(section.heading, margin, y);
      y += 6;
    }
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.setTextColor(30, 41, 59);
    for (const raw of section.lines || []) {
      if (raw === "") {
        y += 3;
        continue;
      }
      const wrapped = pdf.splitTextToSize(String(raw), width);
      for (const line of wrapped) {
        ensure(6);
        pdf.text(line, margin, y);
        y += 5.6;
      }
    }
  }
  pdf.save(fileName);
}

/** Landscape routine table as a real text PDF. */
export function downloadRoutinePdf({ fileName, title, subtitle, days, slots, cells }) {
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "landscape" });
  const margin = 12;
  const pageW = 297;
  const usable = pageW - margin * 2;
  let y = 16;
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.setTextColor(...NAVY);
  pdf.text(title || "Class Routine", margin, y);
  y += 6;
  if (subtitle) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10.5);
    pdf.setTextColor(90, 90, 90);
    pdf.text(subtitle, margin, y);
    y += 6;
  }
  const cols = slots.length + 1;
  const colW = usable / cols;
  const rowH = 16;
  const drawRow = (values, header) => {
    if (y + rowH > 198) {
      pdf.addPage();
      y = 14;
    }
    values.forEach((v, i) => {
      const x = margin + i * colW;
      if (header) {
        pdf.setFillColor(...NAVY);
        pdf.rect(x, y, colW, rowH, "F");
        pdf.setTextColor(255, 255, 255);
        pdf.setFont("helvetica", "bold");
      } else {
        pdf.setDrawColor(203, 213, 225);
        pdf.rect(x, y, colW, rowH);
        pdf.setTextColor(30, 41, 59);
        pdf.setFont("helvetica", i === 0 ? "bold" : "normal");
      }
      pdf.setFontSize(9);
      const lines = pdf.splitTextToSize(String(v || ""), colW - 3).slice(0, 3);
      pdf.text(lines, x + 1.5, y + 5);
    });
    y += rowH;
  };
  drawRow(["Day", ...slots], true);
  days.forEach((day) => {
    drawRow([day, ...slots.map((_, i) => cells[`${day}-${i}`] || "")], false);
  });
  pdf.save(fileName);
}

/** Real-text ATS CV: selectable/extractable, clean headings, paginates.
 *  lines come from buildCvTextLines(); ALL-CAPS lines become headings. */
export function downloadCvAtsPdf(lines, fileName = "my-cv-ats.pdf") {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 18;
  const width = 210 - margin * 2;
  let y = 18;
  const ensure = (h) => {
    if (y + h > 282) {
      pdf.addPage();
      y = 18;
    }
  };
  lines.forEach((raw, idx) => {
    const line = String(raw || "");
    if (!line) {
      y += 2.5;
      return;
    }
    const isHeading = line === line.toUpperCase() && /[A-Z]/.test(line) && idx > 2;
    if (idx === 0) {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(20);
      pdf.setTextColor(...NAVY);
      const wrapped = pdf.splitTextToSize(line, width);
      ensure(wrapped.length * 8);
      pdf.text(wrapped, margin, y);
      y += wrapped.length * 8;
      pdf.setDrawColor(...ORANGE);
      pdf.setLineWidth(0.9);
      pdf.line(margin, y, margin + 32, y);
      y += 6;
      return;
    }
    if (isHeading) {
      ensure(11);
      y += 3;
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(12);
      pdf.setTextColor(...NAVY);
      pdf.text(line, margin, y);
      y += 2;
      pdf.setDrawColor(...ORANGE);
      pdf.setLineWidth(0.5);
      pdf.line(margin, y, margin + width, y);
      y += 5.5;
      return;
    }
    pdf.setFont("helvetica", idx <= 2 ? "bold" : "normal");
    pdf.setFontSize(idx <= 2 ? 11 : 10.5);
    pdf.setTextColor(30, 41, 59);
    const wrapped = pdf.splitTextToSize(line, width);
    for (const part of wrapped) {
      ensure(5.6);
      pdf.text(part, margin, y);
      y += 5.4;
    }
  });
  pdf.save(fileName);
}
