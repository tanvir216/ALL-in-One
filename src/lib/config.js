export const SITE = {
  name: "VersityReport",
  tagline: "University Document Builder",
  url: "https://all-in-one-eight-pied.vercel.app",
  description:
    "Cover pages, CVs, CGPA, application letters, references, lab reports and class routines for university students — free, no sign-up, no watermarks.",
  year: new Date().getFullYear(),
};

// Feature flags. All true in the free version.
export const FEATURES = {
  coverDesigns: 24,
  cvTemplates: 10,
  pdfExport: true,
  localDrafts: true,
  cgpaTargetPlanner: true,
};

export const COVER_DRAFT_KEY = "versityreport-cover-draft-v2";
export const CV_DRAFT_KEY = "versity-report-cv-draft-v2";
export const CGPA_DRAFT_KEY = "versityreport-cgpa-draft-v2";
