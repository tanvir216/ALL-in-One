export const COVER_DESIGNS = {
  Classic: {
    pageClass: "border-t-8",
    titleClass: "font-serif",
    layout: "classic",
    banner: false,
  },
  Modern: {
    pageClass: "border-l-8",
    titleClass: "font-sans font-extrabold tracking-tight",
    layout: "modern",
    banner: false,
  },
  Minimal: {
    pageClass: "",
    titleClass: "font-sans font-light",
    layout: "minimal",
    banner: false,
  },
  Elegant: {
    pageClass: "border-4",
    titleClass: "font-serif italic",
    layout: "classic",
    banner: false,
  },
  Bordered: {
    pageClass: "border-8",
    titleClass: "font-serif",
    layout: "classic",
    banner: false,
  },
  Formal: {
    pageClass: "border-y-4",
    titleClass: "font-serif tracking-wide",
    layout: "classic",
    banner: false,
  },
  Colorful: {
    pageClass: "border-t-8",
    titleClass: "font-sans font-black",
    layout: "colorful",
    banner: true,
  },
  Academic: {
    pageClass: "border-x-4",
    titleClass: "font-serif",
    layout: "classic",
    banner: false,
  },
  Gradient: {
    pageClass: "",
    titleClass: "font-sans font-extrabold",
    layout: "gradient",
    banner: true,
  },
  "Dark Pro": {
    pageClass: "",
    titleClass: "font-sans font-bold",
    layout: "dark",
    banner: true,
  },
  Crest: {
    pageClass: "border-4",
    titleClass: "font-serif",
    layout: "crest",
    banner: false,
  },
  Corporate: {
    pageClass: "border-t-4",
    titleClass: "font-sans font-bold uppercase",
    layout: "classic",
    banner: false,
  },
  Vintage: {
    pageClass: "border-4 border-dashed",
    titleClass: "font-serif italic",
    layout: "classic",
    banner: false,
  },
  Neon: {
    pageClass: "border-4",
    titleClass: "font-sans font-black tracking-widest",
    layout: "neon",
    banner: true,
  },
  Pastel: {
    pageClass: "",
    titleClass: "font-sans font-semibold",
    layout: "pastel",
    banner: false,
  },
  Royal: {
    pageClass: "border-8",
    titleClass: "font-serif",
    layout: "royal",
    banner: true,
  },
  Tech: {
    pageClass: "border-l-8",
    titleClass: "font-mono font-bold",
    layout: "modern",
    banner: false,
  },
  Nature: {
    pageClass: "border-t-8",
    titleClass: "font-serif",
    layout: "pastel",
    banner: false,
  },
  // --- NEW in the Next.js version (designs 19–24) ---
  Ocean: {
    pageClass: "",
    titleClass: "font-sans font-extrabold",
    layout: "ocean",
    banner: true,
  },
  Forest: {
    pageClass: "border-l-8",
    titleClass: "font-serif font-bold",
    layout: "forest",
    banner: false,
  },
  Sunset: {
    pageClass: "",
    titleClass: "font-sans font-black",
    layout: "sunset",
    banner: true,
  },
  Mono: {
    pageClass: "border-4",
    titleClass: "font-sans font-bold tracking-widest uppercase",
    layout: "mono",
    banner: false,
  },
  Gold: {
    pageClass: "border-4",
    titleClass: "font-serif font-bold",
    layout: "gold",
    banner: true,
  },
  Blueprint: {
    pageClass: "",
    titleClass: "font-mono font-bold",
    layout: "blueprint",
    banner: false,
  },
};

export const DESIGN_NAMES = Object.keys(COVER_DESIGNS);

// The 12 accent colours and 9 background colours.
export const ACCENT_COLORS = [
  { name: "Navy", value: "#0B1F3A" },
  { name: "Red", value: "#dc2626" },
  { name: "Green", value: "#16a34a" },
  { name: "Purple", value: "#9333ea" },
  { name: "Orange", value: "#ea580c" },
  { name: "Teal", value: "#0d9488" },
  { name: "Pink", value: "#db2777" },
  { name: "Indigo", value: "#4f46e5" },
  { name: "Amber", value: "#d97706" },
  { name: "Slate", value: "#475569" },
  { name: "Rose", value: "#e11d48" },
  { name: "Emerald", value: "#059669" },
];

export const BG_COLORS = [
  { name: "White", value: "#ffffff" },
  { name: "Cream", value: "#fffbeb" },
  { name: "Ivory", value: "#fffff0" },
  { name: "Mist", value: "#f1f5f9" },
  { name: "Soft Orange", value: "#FFF4E6" },
  { name: "Soft Pink", value: "#fdf2f8" },
  { name: "Soft Green", value: "#f0fdf4" },
  { name: "Light Gray", value: "#f8fafc" },
  { name: "Dark", value: "#0B1F3A" },
];

export const FONT_FAMILIES = [
  "Times New Roman",
  "Arial",
  "Georgia",
  "Courier New",
  "Verdana",
  "Trebuchet MS",
  "Garamond",
  "Palatino Linotype",
  "Book Antiqua",
  "Cambria",
  "Calibri",
  "Tahoma",
];

export const FONT_SIZES = {
  Small: "0.85",
  Medium: "1",
  Large: "1.15",
  "Extra Large": "1.3",
};

export const FONT_STYLES = {
  Normal: { fontStyle: "normal", fontWeight: "400" },
  Italic: { fontStyle: "italic", fontWeight: "400" },
  Bold: { fontStyle: "normal", fontWeight: "700" },
  "Bold Italic": { fontStyle: "italic", fontWeight: "700" },
};

export const LINE_SPACINGS = {
  Tight: "1.2",
  Normal: "1.5",
  Relaxed: "1.8",
  Loose: "2.1",
};

export const BORDER_STYLES = {
  None: "none",
  "Thin Line": "1px solid",
  "Thick Line": "3px solid",
  "Double Line": "double 4px",
  Dashed: "dashed 2px",
  Dotted: "dotted 2px",
  "Shadow Frame": "none",
  "Elegant Corner": "none",
};

export const BG_PATTERNS = {
  "Plain White": "",
  "Subtle Dots": "bg-dots",
  "Grid Lines": "bg-grid",
  "Diagonal Lines": "bg-diagonal",
  "Paper Texture": "bg-dots",
  "Light Gradient": "",
  "Accent Gradient": "",
};

export const PAGE_MARGINS = {
  Narrow: "px-4 py-3",
  Normal: "px-8 py-6",
  Wide: "px-12 py-10",
};
