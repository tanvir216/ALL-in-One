import "./globals.css";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import { SITE } from "../lib/config.js";
import LanguageProvider from "../components/LanguageProvider.jsx";
import PwaRegister from "../components/PwaRegister.jsx";

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "VersityReport — University Document Builder",
    template: "%s | VersityReport",
  },
  description: SITE.description,
  keywords: [
    "cover page maker",
    "CV builder",
    "CGPA calculator",
    "application letter builder",
    "reference generator APA MLA IEEE",
    "lab report builder",
    "attendance calculator",
    "class routine maker",
    "university document builder",
    "Bangladesh students",
  ],
  authors: [{ name: "Tanvir" }],
  icons: { icon: "/favicon.svg", apple: "/icon-192.png" },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: "VersityReport — University Document Builder",
    description: SITE.description,
    url: SITE.url,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "VersityReport" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.png"],
    title: "VersityReport — University Document Builder",
    description: SITE.description,
  },
  robots: { index: true, follow: true },
};

export const viewport = { themeColor: "#0B1F3A" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen text-slate-800 antialiased">
        <LanguageProvider>
          <Header />
          {children}
          <Footer />
          <PwaRegister />
        </LanguageProvider>
      </body>
    </html>
  );
}
