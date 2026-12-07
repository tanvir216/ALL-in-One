import "./globals.css";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import { SITE } from "../lib/config.js";

export const metadata = {
  title: "VersityReport — University Document Builder",
  description: SITE.description,
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen text-slate-800 antialiased">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
