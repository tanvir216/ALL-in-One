import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
import { jsPDF } from "jspdf";
import JSZip from "jszip";

export function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function downloadBytes(bytes, fileName, type = "application/pdf") {
  downloadBlob(new Blob([bytes], { type }), fileName);
}

export async function readFileBytes(file) {
  return new Uint8Array(await file.arrayBuffer());
}

export async function getPdfPageCount(bytes) {
  const doc = await PDFDocument.load(bytes);
  return doc.getPageCount();
}

let pdfjsLib = null;
export async function getPdfjs() {
  if (pdfjsLib) return pdfjsLib;
  const mod = await import("pdfjs-dist");
  // Load the worker at the exact same version as the installed API
  // (mod.version). A hard-coded older CDN version broke every
  // PDF-reading tool when the package updated.
  mod.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${mod.version}/build/pdf.worker.min.mjs`;
  pdfjsLib = mod;
  return mod;
}

// ---------- 1. Merge ----------
export async function mergePdfs(fileList) {
  const out = await PDFDocument.create();
  for (const { bytes } of fileList) {
    const src = await PDFDocument.load(bytes);
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  return out.save();
}

// ---------- 2. Split ----------
/** Parse "1-3, 5, 7-9" into [{start, end}] (1-based, inclusive). */
export function parseRanges(text, pageCount) {
  const ranges = [];
  for (const part of String(text).split(",")) {
    const p = part.trim();
    if (!p) continue;
    const m = p.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      const s = parseInt(m[1], 10);
      const e = parseInt(m[2], 10);
      if (s < 1 || e > pageCount || s > e)
        throw new Error(
          `Invalid range: "${p}" — enter pages between 1 and ${pageCount}.`,
        );
      ranges.push({ start: s, end: e });
    } else if (/^\d+$/.test(p)) {
      const n = parseInt(p, 10);
      if (n < 1 || n > pageCount)
        throw new Error(
          `Invalid page: ${n} — enter pages between 1 and ${pageCount}.`,
        );
      ranges.push({ start: n, end: n });
    } else {
      throw new Error(
        `Could not understand: "${p}" — write it like: 1-3, 5, 7-9`,
      );
    }
  }
  if (!ranges.length) throw new Error("Enter at least one range, e.g. 1-3, 5");
  return ranges;
}

export async function splitPdf(bytes, ranges) {
  const src = await PDFDocument.load(bytes);
  const results = [];
  for (const r of ranges) {
    const out = await PDFDocument.create();
    const indices = [];
    for (let i = r.start - 1; i <= r.end - 1; i++) indices.push(i);
    const pages = await out.copyPages(src, indices);
    pages.forEach((p) => out.addPage(p));
    results.push({
      name: `pages-${r.start}-${r.end}.pdf`,
      bytes: await out.save(),
    });
  }
  return results;
}

export async function splitEveryPage(bytes) {
  const src = await PDFDocument.load(bytes);
  const results = [];
  for (let i = 0; i < src.getPageCount(); i++) {
    const out = await PDFDocument.create();
    const [page] = await out.copyPages(src, [i]);
    out.addPage(page);
    results.push({ name: `page-${i + 1}.pdf`, bytes: await out.save() });
  }
  return results;
}

// ---------- 3. Compress ----------
// Re-builds the PDF from its pages only, dropping unused objects.
// Quality setting controls how aggressively we re-save; already
// optimised PDFs may shrink very little — the caller shows both sizes.
export async function compressPdf(bytes, quality = "medium") {
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, src.getPageIndices());
  pages.forEach((p) => out.addPage(p));
  // useObjectStreams: true is the smaller representation.
  const saved = await out.save({
    useObjectStreams: quality !== "high",
    addDefaultPage: false,
  });
  return saved;
}

// ---------- 4. JPG to PDF ----------
export async function jpgToPdf(
  images,
  pageSize = "A4",
  orientation = "portrait",
  marginMm = 10,
) {
  const sizes = {
    A4: [210, 297],
    Letter: [216, 279],
    Legal: [216, 356],
    A5: [148, 210],
  };
  let [w, h] = sizes[pageSize] || sizes.A4;
  if (orientation === "landscape") [w, h] = [h, w];
  const pdf = new jsPDF({ orientation, unit: "mm", format: [w, h] });
  for (let i = 0; i < images.length; i++) {
    if (i > 0) pdf.addPage([w, h], orientation);
    const { dataUrl, width, height } = images[i];
    const maxW = w - marginMm * 2;
    const maxH = h - marginMm * 2;
    const scale = Math.min(maxW / width, maxH / height);
    const dw = width * scale;
    const dh = height * scale;
    const x = (w - dw) / 2;
    const y = (h - dh) / 2;
    const format = dataUrl.startsWith("data:image/png") ? "PNG" : "JPEG";
    pdf.addImage(dataUrl, format, x, y, dw, dh);
  }
  return pdf.output("arraybuffer");
}

/** Load an image File and return { dataUrl, width, height }. */
export function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () =>
        resolve({
          dataUrl: reader.result,
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      img.onerror = () =>
        reject(new Error(`Could not read the image: ${file.name}`));
      img.src = reader.result;
    };
    reader.onerror = () =>
      reject(new Error(`Could not read the file: ${file.name}`));
    reader.readAsDataURL(file);
  });
}

// ---------- 5. PDF to JPG ----------
export async function pdfToJpg(bytes, scale = 2) {
  const pdfjs = await getPdfjs();
  const doc = await pdfjs.getDocument({ data: bytes }).promise;
  const results = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext("2d");
    await page.render({ canvasContext: ctx, viewport }).promise;
    const blob = await new Promise((res) =>
      canvas.toBlob(res, "image/jpeg", 0.92),
    );
    results.push({ name: `page-${i}.jpg`, blob });
  }
  return results;
}

export async function zipFiles(files) {
  const zip = new JSZip();
  for (const f of files) zip.file(f.name, f.blob);
  return zip.generateAsync({ type: "blob" });
}

// ---------- 6. Rotate ----------
export async function rotatePdf(bytes, angle, pageIndices = null) {
  const doc = await PDFDocument.load(bytes);
  const indices = pageIndices ?? doc.getPageIndices();
  for (const i of indices) {
    const page = doc.getPage(i);
    const current = page.getRotation().angle;
    page.setRotation(degrees((current + angle) % 360));
  }
  return doc.save();
}


// ---------- Bengali / non-Latin text ----------
// Standard PDF fonts (Helvetica) cannot encode Bengali — drawText throws
// "WinAnsi cannot encode". Render such text with the browser's own font
// shaping onto a canvas and stamp it as a transparent PNG instead, so
// Bengali conjuncts and matras come out exactly as typed.
export function needsCanvasText(text) {
  return /[^\x00-\xFF]/.test(String(text || ""));
}
export function renderTextPng(text, { fontSize = 48, color = "#0B1F3A", bold = false } = {}) {
  const scale = 3;
  const font = `${bold ? "700" : "400"} ${fontSize * scale}px "Hind Siliguri","Noto Sans Bengali",sans-serif`;
  const meas = document.createElement("canvas").getContext("2d");
  meas.font = font;
  const w = Math.ceil(meas.measureText(text).width) + 8 * scale;
  const h = Math.ceil(fontSize * scale * 1.6);
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.font = font; ctx.fillStyle = color; ctx.textBaseline = "middle";
  ctx.fillText(text, 4 * scale, h / 2);
  return { dataUrl: canvas.toDataURL("image/png"), width: w / scale, height: h / scale };
}

// ---------- 7. Watermark ----------
export async function watermarkPdf(
  bytes,
  {
    text,
    fontSize = 48,
    color = "#dc2626",
    opacity = 0.3,
    rotation = -45,
    position = "diagonal",
  },
) {
  const doc = await PDFDocument.load(bytes);
  const [r, g, b] = hexToRgb(color);
  // Bengali/non-Latin: stamp a canvas-rendered PNG (correct shaping).
  let stamp = null, font = null;
  if (needsCanvasText(text)) {
    const img = renderTextPng(text, { fontSize, color, bold: true });
    stamp = { png: await doc.embedPng(img.dataUrl), w: img.width, h: img.height };
  } else {
    font = await doc.embedFont(StandardFonts.HelveticaBold);
  }
  const draw = (page, x, y, rot) => {
    if (stamp) page.drawImage(stamp.png, { x, y: y - stamp.h / 2, width: stamp.w, height: stamp.h, opacity, rotate: degrees(rot) });
    else page.drawText(text, { x, y, size: fontSize, font, color: rgb(r, g, b), opacity, rotate: degrees(rot) });
  };
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const textWidth = stamp ? stamp.w : font.widthOfTextAtSize(text, fontSize);
    if (position === "tiled") {
      for (let x = 0; x < width; x += textWidth + 80) {
        for (let y = 20; y < height; y += fontSize + 90) {
          draw(page, x, y, rotation);
        }
      }
    } else if (position === "centre") {
      draw(page, (width - textWidth) / 2, height / 2, 0);
    } else {
      // diagonal — one big stamp across the middle
      draw(page, (width - textWidth) / 2, height / 2, rotation);
    }
  }
  return doc.save();
}

// ---------- 8. Page Numbers ----------
export async function addPageNumbers(
  bytes,
  {
    position = "bottom-centre",
    startNumber = 1,
    fontSize = 12,
    color = "#334155",
  },
) {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const [r, g, b] = hexToRgb(color);
  doc.getPages().forEach((page, i) => {
    const { width, height } = page.getSize();
    const text = String(startNumber + i);
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    let x = (width - textWidth) / 2;
    let y = 20;
    if (position === "bottom-right") {
      x = width - textWidth - 20;
      y = 20;
    }
    if (position === "bottom-left") {
      x = 20;
      y = 20;
    }
    if (position === "top-centre") {
      x = (width - textWidth) / 2;
      y = height - 30;
    }
    if (position === "top-right") {
      x = width - textWidth - 20;
      y = height - 30;
    }
    if (position === "top-left") {
      x = 20;
      y = height - 30;
    }
    page.drawText(text, { x, y, size: fontSize, font, color: rgb(r, g, b) });
  });
  return doc.save();
}

// ---------- 9. Organize ----------
export async function organizePdf(bytes, newOrder, deleteIndices = []) {
  const src = await PDFDocument.load(bytes);
  const keep = newOrder.filter((i) => !deleteIndices.includes(i));
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, keep);
  pages.forEach((p) => out.addPage(p));
  return out.save();
}

/** Render small thumbnails (data URLs) for the Organize page. */
export async function pdfThumbnails(bytes, scale = 0.45) {
  const pdfjs = await getPdfjs();
  const doc = await pdfjs.getDocument({ data: bytes }).promise;
  const thumbs = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport })
      .promise;
    thumbs.push(canvas.toDataURL("image/jpeg", 0.7));
  }
  return thumbs;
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
