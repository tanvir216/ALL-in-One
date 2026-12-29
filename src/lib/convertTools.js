import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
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
