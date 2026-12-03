import { createContext, useContext, useState, useEffect } from "react";
import en from "../locales/en";
import hi from "../locales/hi";
import mr from "../locales/mr";

const LOCALES = { en, hi, mr };

const LANGUAGE_KEY = "gp_language";

const LanguageContext = createContext({
  lang: "en",
  t: en,
  setLang: () => {},
  languages: [
    { code: "en", label: "EN", name: "English" },
    { code: "hi", label: "हि", name: "हिंदी" },
    { code: "mr", label: "म", name: "मराठी" },
  ],
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    return localStorage.getItem(LANGUAGE_KEY) || "en";
  });

  const setLang = (code) => {
    setLangState(code);
    localStorage.setItem(LANGUAGE_KEY, code);
  };

  const t = LOCALES[lang] || en;

  return (
    <LanguageContext.Provider
      value={{
        lang,
        t,
        setLang,
        languages: [
          { code: "en", label: "EN", name: "English" },
          { code: "hi", label: "हि", name: "हिंदी" },
          { code: "mr", label: "म", name: "मराठी" },
        ],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export default LanguageContext;
