"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { useLanguage } from "./LanguageProvider.jsx";

/** Registers the offline service worker and shows an Install button
 *  when the browser offers PWA installation. */
export default function PwaRegister() {
  const { lang } = useLanguage();
  const [installEvent, setInstallEvent] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    function onPrompt(e) {
      e.preventDefault();
      setInstallEvent(e);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!installEvent || dismissed) return null;

  async function install() {
    installEvent.prompt();
    try {
      await installEvent.userChoice;
    } catch {}
    setInstallEvent(null);
  }

  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-slate-200 bg-white py-2 pl-5 pr-2 shadow-xl">
      <span className="whitespace-nowrap text-sm font-semibold text-navy-950">
        {lang === "bn" ? "VersityReport অ্যাপ ইনস্টল করুন" : "Install VersityReport app"}
      </span>
      <button type="button" onClick={install} className="btn-primary !px-4 !py-2">
        <Download size={15} /> {lang === "bn" ? "ইনস্টল" : "Install"}
      </button>
      <button
        type="button"
        aria-label="Dismiss install prompt"
        onClick={() => setDismissed(true)}
        className="rounded-full p-1.5 text-slate-400 hover:text-slate-700"
      >
        <X size={16} />
      </button>
    </div>
  );
}
