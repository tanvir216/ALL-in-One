// config.js — site-wide settings in ONE place.
// Everything here is free: every template, every feature, no paywall.
export const SITE = {
  name: 'VersityReport',
  tagline: 'University Document Builder',
  url: 'https://versityreport.lovable.app',
  description:
    'Create stunning cover pages, professional CVs, and calculate your CGPA — free, no sign-up, no watermarks.',
  year: 2025,
}

// Feature flags. All true in the free version.
export const FEATURES = {
  coverDesigns: 24,
  cvTemplates: 10,
  pdfExport: true,
  localDrafts: true,
  cgpaTargetPlanner: true,
  pdfTools: true, // 28 free client-side tools under /tools
}

export const COVER_DRAFT_KEY = 'versityreport-cover-draft-v2'
export const CV_DRAFT_KEY = 'versity-report-cv-draft-v2'
export const CGPA_DRAFT_KEY = 'versityreport-cgpa-draft-v2'
