import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";

export type Language = "en" | "ar";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
  /** Pick localized value with English fallback. */
  tr: (en?: string | null, ar?: string | null) => string;
  dir: "ltr" | "rtl";
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

const STORAGE_KEY = "bsdi-language";

// Static UI dictionary
const dict: Record<string, { en: string; ar: string }> = {
  // Header / nav
  "nav.login": { en: "Login", ar: "تسجيل الدخول" },
  "nav.logout": { en: "Log out", ar: "تسجيل الخروج" },
  "nav.admin": { en: "Admin", ar: "الإدارة" },
  "nav.backToPortal": { en: "Back to Portal", ar: "العودة إلى البوابة" },
  "lang.toggle": { en: "العربية", ar: "English" },
  "lang.label": { en: "Language", ar: "اللغة" },

  // Hero (fallback static — DB values override)
  "hero.title": { en: "BSDI", ar: "BSDI" },
  "hero.sub1": { en: "Geospatial", ar: "البيانات المكانية" },
  "hero.sub2": { en: "Metadata Platform", ar: "منصة البيانات الوصفية" },
  "hero.desc": {
    en: "Centralized access to standardized geospatial data and metadata",
    ar: "وصول مركزي إلى البيانات الجغرافية المكانية الموحدة والبيانات الوصفية",
  },

  // Admin: hero page
  "admin.hero.title": { en: "Hero Section", ar: "قسم البانر الرئيسي" },
  "admin.hero.bgImage": { en: "Background Image", ar: "صورة الخلفية" },
  "admin.hero.upload": { en: "Upload Image", ar: "رفع صورة" },
  "admin.hero.overlay": { en: "Background Dark Overlay Opacity", ar: "شفافية التراكب الداكن" },
  "admin.hero.mainTitle": { en: "Main Title", ar: "العنوان الرئيسي" },
  "admin.hero.sub1": { en: "Subtitle Line 1", ar: "العنوان الفرعي - السطر الأول" },
  "admin.hero.sub2": { en: "Subtitle Line 2", ar: "العنوان الفرعي - السطر الثاني" },
  "admin.hero.desc": { en: "Description", ar: "الوصف" },
  "admin.hero.save": { en: "Save Changes", ar: "حفظ التغييرات" },
  "admin.hero.english": { en: "English", ar: "الإنجليزية" },
  "admin.hero.arabic": { en: "Arabic (العربية)", ar: "العربية" },
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === "undefined") return "en";
    return (localStorage.getItem(STORAGE_KEY) as Language) || "en";
  });

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEY, lang);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === "en" ? "ar" : "en");
  }, [language, setLanguage]);

  useEffect(() => {
    const applyDir = () => {
      const isAdmin =
        typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
      const dir = language === "ar" && !isAdmin ? "rtl" : "ltr";
      document.documentElement.setAttribute("dir", dir);
      document.documentElement.setAttribute("lang", isAdmin ? "en" : language);
    };
    applyDir();
    // Re-apply on history navigation so admin always stays LTR.
    window.addEventListener("popstate", applyDir);
    // Patch pushState/replaceState to fire a custom event we can listen to.
    const origPush = history.pushState;
    const origReplace = history.replaceState;
    history.pushState = function (...args) {
      const r = origPush.apply(this, args as any);
      window.dispatchEvent(new Event("locationchange"));
      return r;
    };
    history.replaceState = function (...args) {
      const r = origReplace.apply(this, args as any);
      window.dispatchEvent(new Event("locationchange"));
      return r;
    };
    window.addEventListener("locationchange", applyDir);
    return () => {
      window.removeEventListener("popstate", applyDir);
      window.removeEventListener("locationchange", applyDir);
      history.pushState = origPush;
      history.replaceState = origReplace;
    };
  }, [language]);

  const t = useCallback(
    (key: string) => {
      const entry = dict[key];
      if (!entry) return key;
      return entry[language] || entry.en;
    },
    [language]
  );

  const tr = useCallback(
    (en?: string | null, ar?: string | null) => {
      if (language === "ar") {
        return (ar && ar.trim()) || en || "";
      }
      return en || "";
    },
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        tr,
        dir: language === "ar" ? "rtl" : "ltr",
        isRTL: language === "ar",
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
};
