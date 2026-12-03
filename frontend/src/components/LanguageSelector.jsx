import { useLanguage } from "../context/LanguageContext";

export default function LanguageSelector({ compact = false }) {
  const { lang, setLang, languages } = useLanguage();

  return (
    <div className="flex items-center gap-1">
      {languages.map(({ code, label, name }) => (
        <button
          key={code}
          onClick={() => setLang(code)}
          title={name}
          aria-label={`Switch to ${name}`}
          className={`
            text-xs font-semibold px-2 py-1 rounded-lg transition-all duration-200
            ${lang === code
              ? "bg-green-600 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            }
          `}
        >
          {compact ? label : name}
        </button>
      ))}
    </div>
  );
}
