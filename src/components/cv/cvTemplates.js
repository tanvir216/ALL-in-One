// cvTemplates.js — the 10 CV templates.
// Each template is a config; CvPreview.jsx renders a distinct
// layout per `layout`. To add a template: add ONE entry here and
// one rendering branch in CvPreview.jsx (or reuse a layout).
export const CV_TEMPLATES = {
  Professional: { layout: 'professional', description: 'Clean two-tone header, classic sections' },
  Modern: { layout: 'modern', description: 'Accent sidebar with skills and contact' },
  Minimal: { layout: 'minimal', description: 'Lots of white space, thin rules' },
  Creative: { layout: 'creative', description: 'Bold colour blocks and big name' },
  Academic: { layout: 'academic', description: 'Serif, centred header, formal sections' },
  Executive: { layout: 'executive', description: 'Dark header band, gold-style accents' },
  // --- NEW in the Next.js version (templates 7–10) ---
  Elegant: { layout: 'elegant', description: 'Serif italic headings, double rules' },
  Bold: { layout: 'bold', description: 'Heavy black headings, uppercase sections' },
  Classic: { layout: 'classic', description: 'Traditional centred CV, timeless' },
  Tech: { layout: 'tech', description: 'Monospace touches, skill bars' },
}

export const CV_TEMPLATE_NAMES = Object.keys(CV_TEMPLATES)

export const CV_FONTS = [
  'Arial', 'Times New Roman', 'Georgia', 'Calibri', 'Verdana',
  'Trebuchet MS', 'Cambria', 'Garamond',
]

export const CV_BG_COLORS = [
  { name: 'White', value: '#ffffff' },
  { name: 'Soft Orange', value: '#FFF4E6' },
  { name: 'Soft Gray', value: '#f8fafc' },
  { name: 'Cream', value: '#fffbeb' },
  { name: 'Soft Green', value: '#f0fdf4' },
  { name: 'Soft Pink', value: '#fdf2f8' },
  { name: 'Lavender', value: '#f5f3ff' },
]

export const CV_SECTIONS = [
  { key: 'objective', label: 'Career Objective' },
  { key: 'summary', label: 'Professional Summary' },
  { key: 'education', label: 'Education' },
  { key: 'experience', label: 'Experience' },
  { key: 'skills', label: 'Skills' },
  { key: 'languages', label: 'Languages' },
  { key: 'projects', label: 'Projects' },
  { key: 'certifications', label: 'Certifications' },
  { key: 'awards', label: 'Awards' },
  { key: 'hobbies', label: 'Hobbies' },
  { key: 'reference', label: 'Reference' },
]

// One text line per entry (textarea, one per line) for these fields.
export function lines(text) {
  return (text || '').split('\n').map((s) => s.trim()).filter(Boolean)
}
