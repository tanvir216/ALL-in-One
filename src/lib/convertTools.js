import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
import { jsPDF } from "jspdf";
import JSZip from "jszip";
import mammoth from "mammoth";
import {
  getPdfjs,
  readFileBytes,
  downloadBlob,
  downloadBytes,
  formatBytes,
  needsCanvasText,
  renderTextPng,
} from "./pdfTools.js";

export { readFileBytes, downloadBlob, downloadBytes, formatBytes };

// ---------- shared helpers ----------
export async function readFileText(file) {
  return file.text();
}

/** Render an HTML element to a multi-page A4 PDF (html2canvas slices). */
export async function elementToPdf(element, fileName, pageSize = "A4") {
  const html2canvas = (await import("html2canvas")).default;
  const sizes = {
    A4: [210, 297],
    Letter: [216, 279],
    Legal: [216, 356],
    A5: [148, 210],
  };
  const [w, h] = sizes[pageSize] || sizes.A4;
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#ffffff",
  });
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [w, h],
  });
  const pxPerMm = canvas.width / w;
  const pagePx = Math.floor(h * pxPerMm);
  let rendered = 0;
  let page = 0;
  while (rendered < canvas.height) {
    const sliceH = Math.min(pagePx, canvas.height - rendered);
    const slice = document.createElement("canvas");
    slice.width = canvas.width;
    slice.height = sliceH;
    slice
      .getContext("2d")
      .drawImage(
        canvas,
        0,
        rendered,
        canvas.width,
        sliceH,
        0,
        0,
        canvas.width,
        sliceH,
      );
    const img = slice.toDataURL("image/png");
    if (page > 0) pdf.addPage([w, h], "portrait");
    pdf.addImage(img, "PNG", 0, 0, w, sliceH / pxPerMm);
    rendered += sliceH;
    page++;
  }
  pdf.save(fileName);
}

/** Paginated plain-text PDF (used by Word → PDF and text downloads).
 * Bengali/non-Latin text is rendered page-by-page on canvas first, because
 * jsPDF's built-in Helvetica cannot encode it (letters came out broken). */
export async function textToPdfBytes(text, title = "") {
  const full = (title ? title + "\n\n" : "") + String(text || "");
  if (needsCanvasText(full) && typeof document !== "undefined") {
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const scale = 2, W = 1240, H = 1754, margin = 110, lineH = 44;
    const lines = [];
    const meas = document.createElement("canvas").getContext("2d");
    meas.font = '30px "Hind Siliguri","Noto Sans Bengali",sans-serif';
    for (const para of full.split(/\n/)) {
      let line = "";
      for (const word of para.split(/\s+/)) {
        if (meas.measureText(line + " " + word).width > W - margin * 2 && line) { lines.push(line); line = word; }
        else line = line ? line + " " + word : word;
      }
      lines.push(line);
    }
    const perPage = Math.floor((H - margin * 2) / lineH);
    for (let i = 0; i < lines.length; i += perPage) {
      if (i > 0) pdf.addPage();
      const canvas = document.createElement("canvas");
      canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#0B1F3A";
      ctx.font = '30px "Hind Siliguri","Noto Sans Bengali",sans-serif';
      lines.slice(i, i + perPage).forEach((l, j) => ctx.fillText(l, margin, margin + j * lineH));
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, 210, 297);
    }
    return pdf.output("arraybuffer");
  }
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 18;
  const maxW = 210 - margin * 2;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(12);
  let y = 20;
  if (title) {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    const tl = pdf.splitTextToSize(title, maxW);
    pdf.text(tl, margin, y);
    y += tl.length * 7 + 4;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(12);
  }
  for (const para of String(text || "").split(/\n/)) {
    const lines = pdf.splitTextToSize(para || " ", maxW);
    for (const line of lines) {
      if (y > 280) { pdf.addPage(); y = 20; }
      pdf.text(line, margin, y);
      y += 6.5;
    }
    y += 2;
  }
  return pdf.output("arraybuffer");
}

/** Extract text + HTML from a .docx file with mammoth. */
export async function docxToTextAndHtml(arrayBuffer) {
  const [raw, html] = await Promise.all([
    mammoth.extractRawText({ arrayBuffer: arrayBuffer.slice(0) }),
    mammoth.convertToHtml({ arrayBuffer: arrayBuffer.slice(0) }),
  ]);
  return { text: raw.value || "", html: html.value || "" };
}

/** Build a .docx Blob from plain text (dynamic docx import). */
export async function textToDocxBlob(text, title = "Document") {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel } =
    await import("docx");
  const children = [];
  for (const line of String(text || "").split(/\n/)) {
    const trimmed = line.trim();
    if (!trimmed) {
      children.push(new Paragraph({ text: "" }));
      continue;
    }
    // Short lines that look like headings become headings.
    if (
      trimmed.length < 80 &&
      /^[A-Z0-9][^.!?]{2,}$/.test(trimmed) &&
      !/[.!?]$/.test(trimmed) &&
      children.length < 40
    ) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          children: [new TextRun(trimmed)],
        }),
      );
    } else {
      children.push(new Paragraph({ children: [new TextRun(trimmed)] }));
    }
  }
  if (!children.length) children.push(new Paragraph({ text: " " }));
  const doc = new Document({
    title,
    sections: [{ children }],
  });
  return Packer.toBlob(doc);
}

/** Extract the text of every PDF page with pdf.js. Returns [pageText, ...]. */
export async function pdfTextPerPage(bytes) {
  const pdfjs = await getPdfjs();
  const doc = await pdfjs.getDocument({ data: bytes }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    const lines = {};
    for (const item of tc.items) {
      const y = Math.round(item.transform[5]);
      (lines[y] = lines[y] || []).push(item.str);
    }
    const text = Object.keys(lines)
      .sort((a, b) => b - a)
      .map((y) => lines[y].join(" "))
      .join("\n");
    pages.push(text);
  }
  return pages;
}

/** Render one PDF page to a JPEG data URL (for PPTX / previews). */
export async function pdfPageImage(bytes, pageNum, scale = 1.5) {
  const pdfjs = await getPdfjs();
  const doc = await pdfjs.getDocument({ data: bytes }).promise;
  const page = await doc.getPage(pageNum);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  await page.render({ canvasContext: canvas.getContext("2d"), viewport })
    .promise;
  return canvas.toDataURL("image/jpeg", 0.92);
}

// ---------- PowerPoint (.pptx) ----------
/** Unzip a .pptx and pull the text of each slide (a:t nodes), in order. */
export async function pptxSlidesText(arrayBuffer) {
  const zip = await JSZip.loadAsync(arrayBuffer);
  const slideFiles = Object.keys(zip.files)
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => {
      const na = parseInt(a.match(/slide(\d+)\.xml/)[1], 10);
      const nb = parseInt(b.match(/slide(\d+)\.xml/)[1], 10);
      return na - nb;
    });
  if (!slideFiles.length)
    throw new Error("No slides found in this PowerPoint file.");
  const slides = [];
  for (const name of slideFiles) {
    const xml = await zip.files[name].async("text");
    // Each <a:p> paragraph becomes one line; <a:t> holds the text.
    const paras = [];
    const pRe = /<a:p[\s>]([\s\S]*?)<\/a:p>/g;
    let pm;
    while ((pm = pRe.exec(xml)) !== null) {
      const texts = [...pm[1].matchAll(/<a:t[^>]*>([^<]*)<\/a:t>/g)].map(
        (m) => m[1],
      );
      const line = texts.join("").trim();
      if (line) paras.push(line);
    }
    slides.push(paras);
  }
  return slides;
}

/** Build a .pptx Blob from slides: [{ title, lines[] }]. Dynamic pptxgenjs. */
export async function slidesToPptxBlob(slides, fileName = "presentation.pptx") {
  const PptxGenJS = (await import("pptxgenjs")).default;
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "WIDE", width: 13.33, height: 7.5 });
  pptx.layout = "WIDE";
  for (const slide of slides) {
    const s = pptx.addSlide();
    s.background = { color: "FFFFFF" };
    const title = slide.title || "";
    const lines = (slide.lines || []).filter(Boolean);
    if (title) {
      s.addText(title, {
        x: 0.6,
        y: 0.4,
        w: 12.1,
        h: 0.9,
        fontSize: 28,
        bold: true,
        color: "0B1F3A",
      });
    }
    if (lines.length) {
      s.addText(lines.join("\n"), {
        x: 0.6,
        y: title ? 1.5 : 0.6,
        w: 12.1,
        h: 5.4,
        fontSize: 16,
        color: "334155",
        valign: "top",
      });
    }
    s.addText("Made with VersityReport", {
      x: 0.6,
      y: 7.05,
      w: 5,
      h: 0.3,
      fontSize: 9,
      color: "94A3B8",
    });
  }
  const blob = await pptx.write({ outputType: "blob" });
  return { blob, fileName };
}

/** Convert PPTX slides (text only) into a PDF. */
export async function pptxToPdfBytes(arrayBuffer) {
  const slides = await pptxSlidesText(arrayBuffer);
  const allText = slides.map((paras, i) => `Slide ${i + 1}\n` + paras.join("\n")).join("\n\n");
  if (needsCanvasText(allText)) return textToPdfBytes(allText);
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 18;
  const maxW = 210 - margin * 2;
  slides.forEach((paras, idx) => {
    if (idx > 0) pdf.addPage();
    let y = 22;
    const title = paras[0] || `Slide ${idx + 1}`;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    for (const line of pdf.splitTextToSize(title, maxW)) {
      pdf.text(line, margin, y);
      y += 8;
    }
    y += 4;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(12);
    for (const para of paras.slice(1)) {
      for (const line of pdf.splitTextToSize(para, maxW)) {
        if (y > 280) {
          pdf.addPage();
          y = 22;
        }
        pdf.text(line, margin, y);
        y += 6.5;
      }
      y += 3;
    }
    if (paras.length <= 1) {
      pdf.setFont("helvetica", "italic");
      pdf.text("(This slide had no other text.)", margin, y);
    }
  });
  return pdf.output("arraybuffer");
}

/** Convert a PDF into a .pptx where every page is a full-slide picture. */
export async function pdfToPptxBlob(bytes) {
  const pdfjs = await getPdfjs();
  const doc = await pdfjs.getDocument({ data: bytes }).promise;
  const PptxGenJS = (await import("pptxgenjs")).default;
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "WIDE", width: 13.33, height: 7.5 });
  pptx.layout = "WIDE";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale: 1.6 });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport })
      .promise;
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    const slide = pptx.addSlide();
    slide.addImage({
      data: dataUrl,
      x: 0,
      y: 0,
      w: 13.33,
      h: 7.5,
      sizing: { type: "contain", w: 13.33, h: 7.5 },
    });
  }
  const blob = await pptx.write({ outputType: "blob" });
  return { blob, fileName: "presentation.pptx", pages: doc.numPages };
}

// ---------- Word ↔ PowerPoint ----------
/** Build a .pptx from Word text: a heading starts a new slide. */
export async function wordTextToPptxBlob(text) {
  const lines = String(text || "")
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) throw new Error("No text found in this Word document.");
  const slides = [];
  let current = { title: "", lines: [] };
  for (const line of lines) {
    const isHeading =
      line.length < 80 && !/[.!?]$/.test(line) && current.lines.length > 0;
    if (isHeading) {
      slides.push(current);
      current = { title: line, lines: [] };
    } else if (!current.title && current.lines.length === 0) {
      current.title = line;
    } else {
      current.lines.push(line);
    }
  }
  slides.push(current);
  // Group very short slides together so we do not make 40 one-line slides.
  const merged = [];
  for (const s of slides) {
    const last = merged[merged.length - 1];
    if (last && !s.title && s.lines.length <= 1 && last.lines.length < 6) {
      last.lines.push(...s.lines);
    } else {
      merged.push(s);
    }
  }
  return slidesToPptxBlob(merged, "document.pptx");
}

// ---------- OCR (tesseract.js, lazy) ----------
/** OCR one image File/Blob/dataURL → text. Loads the model on first use. */
export async function ocrImageText(image, onProgress) {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("ben+eng", undefined, {
    logger: (m) => {
      if (onProgress && m.status === "recognizing text" && m.progress != null) {
        onProgress(Math.round(m.progress * 100));
      }
    },
  });
  try {
    const { data } = await worker.recognize(image);
    return data.text || "";
  } finally {
    try {
      await worker.terminate();
    } catch {
      /* ignore */
    }
  }
}

// ---------- PDF → Word / Excel / Markdown ----------
export async function pdfToDocxBlob(bytes) {
  const pages = await pdfTextPerPage(bytes);
  const text = pages.map((p, i) => `Page ${i + 1}\n${p}`).join("\n\n");
  const blob = await textToDocxBlob(text, "Converted PDF");
  return { blob, fileName: "document.docx", pages: pages.length };
}

export async function pdfToMarkdownText(bytes) {
  const pages = await pdfTextPerPage(bytes);
  const out = [];
  pages.forEach((p, i) => {
    out.push(`## Page ${i + 1}\n`);
    for (const line of p.split("\n")) {
      const t = line.trim();
      if (!t) continue;
      // Short all-caps / title-like lines become headings.
      if (t.length < 70 && t === t.toUpperCase() && /[A-Z]/.test(t))
        out.push(`### ${t}\n`);
      else out.push(`${t}\n`);
    }
    out.push("");
  });
  return out.join("\n");
}

// Minimal .xlsx write/read with JSZip — replaces the old `xlsx` package
// (0.18.5 on npm has known vulnerabilities and no fixed npm release).
const xmlEsc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const xmlUnesc = (v) => String(v).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
const colName = (i) => { let n = i + 1, out = ""; while (n > 0) { const m = (n - 1) % 26; out = String.fromCharCode(65 + m) + out; n = Math.floor((n - 1) / 26); } return out; };

async function rowsToXlsxBlob(rows, sheetName = "Sheet1") {
  const zip = new JSZip();
  const sheetRows = rows.map((row, r) =>
    `<row r="${r + 1}">` + row.map((c, i) =>
      typeof c === "number"
        ? `<c r="${colName(i)}${r + 1}"><v>${c}</v></c>`
        : `<c r="${colName(i)}${r + 1}" t="inlineStr"><is><t xml:space="preserve">${xmlEsc(c ?? "")}</t></is></c>`
    ).join("") + "</row>").join("");
  zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
  zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  zip.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xmlEsc(sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`);
  zip.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`);
  zip.file("xl/worksheets/sheet1.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheetRows}</sheetData></worksheet>`);
  return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

/** Read every sheet of an .xlsx → [{ name, rows: [[cell,...],...] }] */
async function xlsxSheets(arrayBuffer) {
  const zip = await JSZip.loadAsync(arrayBuffer);
  const shared = [];
  if (zip.files["xl/sharedStrings.xml"]) {
    const xml = await zip.files["xl/sharedStrings.xml"].async("text");
    for (const m of xml.matchAll(/<si>([\s\S]*?)<\/si>/g))
      shared.push([...m[1].matchAll(/<t[^>]*>([^<]*)<\/t>/g)].map((t) => xmlUnesc(t[1])).join(""));
  }
  const wbXml = await zip.files["xl/workbook.xml"].async("text");
  const names = [...wbXml.matchAll(/<sheet[^>]*name="([^"]*)"/g)].map((m) => xmlUnesc(m[1]));
  const sheetFiles = Object.keys(zip.files)
    .filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n))
    .sort((a, b) => parseInt(a.match(/sheet(\d+)/)[1]) - parseInt(b.match(/sheet(\d+)/)[1]));
  if (!sheetFiles.length) throw new Error("No sheets found in this Excel file.");
  const sheets = [];
  for (let i = 0; i < sheetFiles.length; i++) {
    const xml = await zip.files[sheetFiles[i]].async("text");
    const rows = [];
    for (const rm of xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
      const row = [];
      for (const cm of rm[1].matchAll(/<c\s+([^>]*)>([\s\S]*?)<\/c>|<c\s+([^>]*)\/>/g)) {
        const attrs = cm[1] || cm[3] || "";
        const inner = cm[2] || "";
        const ref = (attrs.match(/r="([A-Z]+)\d+"/) || [])[1] || "";
        let col = 0; for (const ch of ref) col = col * 26 + (ch.charCodeAt(0) - 64);
        col = Math.max(0, col - 1);
        let val = "";
        if (/t="s"/.test(attrs)) val = shared[parseInt((inner.match(/<v>([^<]*)<\/v>/) || [])[1], 10)] ?? "";
        else if (/t="inlineStr"/.test(attrs)) val = [...inner.matchAll(/<t[^>]*>([^<]*)<\/t>/g)].map((t) => xmlUnesc(t[1])).join("");
        else val = xmlUnesc((inner.match(/<v>([^<]*)<\/v>/) || [])[1] ?? "");
        while (row.length < col) row.push("");
        row[col] = val;
      }
      rows.push(row);
    }
    sheets.push({ name: names[i] || `Sheet${i + 1}`, rows });
  }
  return sheets;
}

export async function pdfToExcelBlob(bytes) {
  const pages = await pdfTextPerPage(bytes);
  const rows = [["Page", "Text"]];
  pages.forEach((p, i) => {
    for (const line of p.split("\n")) {
      if (line.trim()) rows.push([i + 1, line.trim()]);
    }
  });
  return {
    blob: await rowsToXlsxBlob(rows, "PDF Text"),
    fileName: "document.xlsx",
    rows: rows.length - 1,
  };
}

export async function excelToPdfBytes(arrayBuffer) {
  const sheets = await xlsxSheets(arrayBuffer);
  const allText = sheets.map((sh) =>
    sh.name + "\n" + sh.rows.map((r) => r.join("  |  ")).join("\n")).join("\n\n");
  if (needsCanvasText(allText)) return textToPdfBytes(allText);
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 14;
  const maxW = 210 - margin * 2;
  sheets.forEach((sh, idx) => {
    if (idx > 0) pdf.addPage();
    let y = 20;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    pdf.text(sh.name, margin, y);
    y += 10;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    for (const row of sh.rows) {
      const text = row.map((c) => String(c)).join("  |  ");
      if (!text.trim()) continue;
      for (const line of pdf.splitTextToSize(text, maxW)) {
        if (y > 285) { pdf.addPage(); y = 20; }
        pdf.text(line, margin, y);
        y += 5;
      }
    }
  });
  return pdf.output("arraybuffer");
}

// ---------- Repair / Crop / Edit / Sign ----------
/** Rebuild a PDF with pdf-lib. Returns { bytes, pages } or throws. */
export async function repairPdfBytes(bytes) {
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, src.getPageIndices());
  pages.forEach((p) => out.addPage(p));
  return { bytes: await out.save(), pages: pages.length };
}

/** Crop every page (or selected pages) by the given margins in points. */
export async function cropPdfBytes(bytes, margins, pageIndices = null) {
  const doc = await PDFDocument.load(bytes);
  const indices = pageIndices ?? doc.getPageIndices();
  for (const i of indices) {
    const page = doc.getPage(i);
    const { width, height } = page.getSize();
    const left = margins.left || 0;
    const right = margins.right || 0;
    const top = margins.top || 0;
    const bottom = margins.bottom || 0;
    const w = Math.max(10, width - left - right);
    const h = Math.max(10, height - top - bottom);
    page.setCropBox(left, bottom, w, h);
    page.setMediaBox(left, bottom, w, h);
  }
  return doc.save();
}

/** Add one line of text at (x, y) on a page (x/y from top-left, in points). */
export async function editPdfAddText(
  bytes,
  { page, text, x, y, fontSize = 16, color = "#0B1F3A" },
) {
  const doc = await PDFDocument.load(bytes);
  const pg = doc.getPage(page);
  const { height } = pg.getSize();
  if (needsCanvasText(text)) {
    const img = renderTextPng(text, { fontSize, color });
    const png = await doc.embedPng(img.dataUrl);
    pg.drawImage(png, { x, y: height - y - img.height / 2, width: img.width, height: img.height });
    return doc.save();
  }
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const [r, g, b] = hexToRgb(color);
  pg.drawText(text, { x, y: height - y, size: fontSize, font, color: rgb(r, g, b) });
  return doc.save();
}

/** Stamp a signature image (data URL) onto chosen pages. */
export async function signPdfBytes(
  bytes,
  dataUrl,
  { pages = null, width = 180, x = 60, yFromBottom = 60 } = {},
) {
  const doc = await PDFDocument.load(bytes);
  const isPng = dataUrl.startsWith("data:image/png");
  const img = isPng ? await doc.embedPng(dataUrl) : await doc.embedJpg(dataUrl);
  const scale = width / img.width;
  const h = img.height * scale;
  const indices = pages ?? doc.getPageIndices();
  for (const i of indices) {
    const page = doc.getPage(i);
    page.drawImage(img, { x, y: yFromBottom, width, height: h });
  }
  return doc.save();
}

/** List the form fields of a PDF (pdf-lib). Returns [{ name, type }]. */
export async function pdfFormFields(bytes) {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const form = doc.getForm();
  return form.getFields().map((f) => ({
    name: f.getName(),
    type: f.constructor.name.replace("PDF", "").replace("Field", ""),
  }));
}

/** Fill text form fields { name: value } and return the new PDF bytes. */
export async function fillPdfForm(bytes, values) {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const form = doc.getForm();
  let filled = 0;
  for (const [name, value] of Object.entries(values)) {
    try {
      const field = form.getTextField(name);
      field.setText(String(value ?? ""));
      field.updateAppearances();
      filled++;
    } catch {
      /* not a text field — skip */
    }
  }
  if (!filled) throw new Error("No matching text fields could be filled.");
  form.flatten();
  return { bytes: await doc.save(), filled };
}

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const v = parseInt(
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h,
    16,
  );
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}
