// pdf.js — one helper used by both builders to download the preview as PDF.
// It screenshots the preview element with html2canvas, then puts the image
// into a PDF with jsPDF. Everything happens in the browser — no server,
// no watermark. Runs only in "use client" components.
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

export const PAGE_SIZES = {
  A4: [210, 297],
  Letter: [216, 279],
  Legal: [216, 356],
  A3: [297, 420],
  A5: [148, 210],
}

export const PAGE_RATIOS = {
  A4: '210 / 297',
  Letter: '216 / 279',
  Legal: '216 / 356',
  A3: '297 / 420',
  A5: '148 / 210',
}

/**
 * Download an element as a PDF in the chosen page size.
 * @param {HTMLElement} element - the preview element to capture
 * @param {string} fileName - e.g. 'cover-page.pdf'
 * @param {string} pageSize - 'A4' | 'Letter' | 'Legal' | 'A3' | 'A5'
 */
export async function downloadPdf(element, fileName, pageSize = 'A4') {
  if (!element) return
  const [w, h] = PAGE_SIZES[pageSize] || PAGE_SIZES.A4
  // scale: 2 keeps the text sharp in the PDF
  const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
  const imgData = canvas.toDataURL('image/png')
  const pdf = new jsPDF({ orientation: w > h ? 'landscape' : 'portrait', unit: 'mm', format: [w, h] })
  pdf.addImage(imgData, 'PNG', 0, 0, w, h)
  pdf.save(fileName)
}

/** Read an uploaded image file and return a data URL for the preview. */
export function readImageFile(file) {
  return new Promise((resolve) => {
    if (!file) return resolve(null)
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.readAsDataURL(file)
  })
}

// --- localStorage drafts (safe: returns null on the server / on error) ---
export function saveDraft(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function loadDraft(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearDraft(key) {
  try {
    localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}
