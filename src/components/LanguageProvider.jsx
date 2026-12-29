"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { STRINGS } from "../lib/i18n.js";

const LanguageContext = createContext({ lang: "en", setLang: () => {}, t: STRINGS.en });

export function useLanguage() {
  return useContext(LanguageContext);
}

export default function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("versityreport-lang");
      if (saved === "bn" || saved === "en") setLangState(saved);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "bn" ? "bn" : "en";
  }, [lang]);

  function setLang(next) {
    setLangState(next);
    try {
      localStorage.setItem("versityreport-lang", next);
    } catch {}
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: STRINGS[lang] || STRINGS.en }}>
      {children}
    </LanguageContext.Provider>
  );
}
