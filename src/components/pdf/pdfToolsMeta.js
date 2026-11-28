// pdfToolsMeta.js — the single list of ALL tools on VersityReport.
// Home page, /tools index, header dropdown and footer all read from
// here, so adding a tool means adding one entry here + a page + a helper.
//
// Categories follow iLovePDF: Organize, Optimize, Convert, Edit.
// Every tool listed here really works, fully in the browser.
import {
  Combine, Scissors, FileArchive, ImagePlus, FileImage,
  RotateCw, Droplets, ListOrdered, ArrowUpDown,
  Presentation, FileText, FileSpreadsheet, FileEdit, PenLine,
  Code, Wrench, ScanLine, ScanText,
  Files, Crop, ClipboardList, FileCode, Camera, Table,
} from 'lucide-react'

export const TOOL_CATEGORIES = ['Organize PDF', 'Optimize PDF', 'Convert PDF', 'Edit PDF']

export const PDF_TOOLS = [
  // ---------- Organize PDF ----------
  { slug: 'merge', href: '/tools/merge', icon: Combine, category: 'Organize PDF', title: 'Merge PDF', text: 'Combine several PDFs into one, in the order you choose.' },
  { slug: 'split', href: '/tools/split', icon: Scissors, category: 'Organize PDF', title: 'Split PDF', text: 'Separate pages or ranges into new PDF files.' },
  { slug: 'organize', href: '/tools/organize', icon: ArrowUpDown, category: 'Organize PDF', title: 'Organize PDF', text: 'Reorder pages and delete the ones you do not need.' },
  { slug: 'rotate', href: '/tools/rotate', icon: RotateCw, category: 'Organize PDF', title: 'Rotate PDF', text: 'Rotate all pages — or selected pages — by 90°, 180° or 270°.' },
  { slug: 'page-numbers', href: '/tools/page-numbers', icon: ListOrdered, category: 'Organize PDF', title: 'Page Numbers', text: 'Add page numbers in the position and size you want.' },
  { slug: 'crop-pdf', href: '/tools/crop-pdf', icon: Crop, category: 'Organize PDF', title: 'Crop PDF', text: 'Trim the margins of every page — or selected pages.' },
  // ---------- Optimize PDF ----------
  { slug: 'compress', href: '/tools/compress', icon: FileArchive, category: 'Optimize PDF', title: 'Compress PDF', text: 'Make a PDF smaller while keeping it readable.' },
  { slug: 'repair-pdf', href: '/tools/repair-pdf', icon: Wrench, category: 'Optimize PDF', title: 'Repair PDF', text: 'Rebuild a damaged PDF and recover what can be saved.' },
  // ---------- Convert PDF ----------
  { slug: 'jpg-to-pdf', href: '/tools/jpg-to-pdf', icon: ImagePlus, category: 'Convert PDF', title: 'JPG to PDF', text: 'Turn JPG / PNG images into one PDF document.' },
  { slug: 'jpeg-to-pdf', href: '/tools/jpeg-to-pdf', icon: ImagePlus, category: 'Convert PDF', title: 'JPEG to PDF', text: 'JPEG is the same as JPG — turn images into one PDF.' },
  { slug: 'pdf-to-jpg', href: '/tools/pdf-to-jpg', icon: FileImage, category: 'Convert PDF', title: 'PDF to JPG', text: 'Convert every PDF page into a JPG image.' },
  { slug: 'pdf-to-word', href: '/tools/pdf-to-word', icon: FileText, category: 'Convert PDF', title: 'PDF to Word', text: 'Extract the text of a PDF into an editable Word file.' },
  { slug: 'word-to-pdf', href: '/tools/word-to-pdf', icon: FileText, category: 'Convert PDF', title: 'Word to PDF', text: 'Convert a Word document into a PDF.' },
  { slug: 'pdf-to-pptx', href: '/tools/pdf-to-pptx', icon: Presentation, category: 'Convert PDF', title: 'PDF to PowerPoint', text: 'Turn every PDF page into a PowerPoint slide.' },
  { slug: 'ppt-to-pdf', href: '/tools/ppt-to-pdf', icon: Presentation, category: 'Convert PDF', title: 'PowerPoint to PDF', text: 'Convert a PowerPoint file into a PDF.' },
  { slug: 'word-to-pptx', href: '/tools/word-to-pptx', icon: Presentation, category: 'Convert PDF', title: 'Word to PowerPoint', text: 'Turn a Word document into a slide deck.' },
  { slug: 'pdf-to-excel', href: '/tools/pdf-to-excel', icon: Table, category: 'Convert PDF', title: 'PDF to Excel', text: 'Pull the text of a PDF into an Excel spreadsheet.' },
  { slug: 'excel-to-pdf', href: '/tools/excel-to-pdf', icon: FileSpreadsheet, category: 'Convert PDF', title: 'Excel to PDF', text: 'Convert an Excel spreadsheet into a PDF.' },
  { slug: 'jpeg-to-word', href: '/tools/jpeg-to-word', icon: ScanText, category: 'Convert PDF', title: 'JPEG to Word', text: 'Read the text in a photo (OCR) into a Word file.' },
  { slug: 'pdf-to-markdown', href: '/tools/pdf-to-markdown', icon: FileCode, category: 'Convert PDF', title: 'PDF to Markdown', text: 'Turn a PDF into a clean Markdown (.md) file.' },
  { slug: 'html-to-pdf', href: '/tools/html-to-pdf', icon: Code, category: 'Convert PDF', title: 'HTML to PDF', text: 'Paste HTML code and convert it into a PDF.' },
  // ---------- Edit PDF ----------
  { slug: 'edit-pdf', href: '/tools/edit-pdf', icon: FileEdit, category: 'Edit PDF', title: 'Edit PDF', text: 'Add text to a PDF page and re-save it.' },
  { slug: 'sign-pdf', href: '/tools/sign-pdf', icon: PenLine, category: 'Edit PDF', title: 'Sign PDF', text: 'Draw or upload a signature and stamp it on your PDF.' },
  { slug: 'watermark', href: '/tools/watermark', icon: Droplets, category: 'Edit PDF', title: 'Watermark', text: 'Stamp text over every page — size, colour, opacity, angle.' },
  { slug: 'ocr-pdf', href: '/tools/ocr-pdf', icon: ScanText, category: 'Edit PDF', title: 'OCR PDF', text: 'Read the text in a scanned PDF and download it as text.' },
  { slug: 'compare-pdf', href: '/tools/compare-pdf', icon: Files, category: 'Edit PDF', title: 'Compare PDF', text: 'Compare two PDFs side by side and spot the differences.' },
  { slug: 'pdf-forms', href: '/tools/pdf-forms', icon: ClipboardList, category: 'Edit PDF', title: 'PDF Forms', text: 'Fill in the form fields of a PDF.' },
  { slug: 'scan-to-pdf', href: '/tools/scan-to-pdf', icon: Camera, category: 'Edit PDF', title: 'Scan to PDF', text: 'Use your camera or photos to make a PDF.' },
]

/** Group the tools by category, in TOOL_CATEGORIES order. */
export function toolsByCategory() {
  return TOOL_CATEGORIES.map((cat) => ({
    category: cat,
    tools: PDF_TOOLS.filter((t) => t.category === cat),
  })).filter((g) => g.tools.length > 0)
}
