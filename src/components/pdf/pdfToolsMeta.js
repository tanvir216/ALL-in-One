
import {
  Combine, Scissors, FileArchive, ImagePlus, FileImage,
  RotateCw, Droplets, ListOrdered, ArrowUpDown,
  FileEdit, PenLine, Wrench, ScanText,
  Files, Crop, ClipboardList, Camera,
} from 'lucide-react'

export const TOOL_CATEGORIES = ['Organize PDF', 'Optimize PDF', 'Image & PDF', 'Edit PDF']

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
  { slug: 'jpg-to-pdf', href: '/tools/jpg-to-pdf', icon: ImagePlus, category: 'Image & PDF', title: 'JPG / JPEG to PDF', text: 'Turn JPG, JPEG or PNG images into one PDF document.' },
  { slug: 'pdf-to-jpg', href: '/tools/pdf-to-jpg', icon: FileImage, category: 'Image & PDF', title: 'PDF to JPG', text: 'Convert every PDF page into a JPG image.' },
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
