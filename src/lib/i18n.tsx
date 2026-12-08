"use client";

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";

export type Locale = "tr" | "en";

interface Translations {
  nav: { about: string; projects: string; contact: string; theme: string; language: string };
  hero: { role: string; focus: string; place: string; cta: string };
  about: {
    title: string;
    bio: string[];
    tools: string;
  };
  projects: {
    title: string;
    all: string;
    individual: string;
    team: string;
    source: string;
    stack: string;
  };
  contact: { title: string; email: string; github: string; linkedin: string };
  footer: { built: string };
}

const translations: Record<Locale, Translations> = {
  tr: {
    nav: {
      about: "Hakkımda",
      projects: "Projeler",
      contact: "İletişim",
      theme: "Temayı değiştir",
      language: "Switch to English",
    },
    hero: {
      role: "Bilgisayar Mühendisi",
      focus: ".NET · Python · Docker",
      place: "Erzincan, 2001",
      cta: "Projeler",
    },
    about: {
      title: "Hakkımda",
      bio: [
        "Merhaba, ben Eyyüp Melih Yalçınkaya. 2001'de Erzincan'da dünyaya geldim.",
        "Liseyi Erzincan Fen Lisesi'nde okudum, ardından Akdeniz Üniversitesi Bilgisayar Mühendisliği bölümünü bitirdim.",
        "Şu ana kadar içinde bulunmaktan en çok keyif aldığım proje chat.akdeniz.edu.tr. Ekip arkadaşlarımla birlikte, Türkiye'de bir üniversitenin yerel yapay zekâ sunucusunda inference edilen ilk sohbet asistanını geliştirdik.",
        "Çoğunlukla backend ve sistem optimizasyonu üzerine çalışıyorum, ama kendimi yapay zekâ ile deterministik sistemler arasındaki köprü olarak tanımlıyorum.",
        "Futbolda Beşiktaşlıyım; mizahla ve müzikle ilgileniyorum.",
      ],
      tools: "Projelerde kullandıklarım",
    },
    projects: {
      title: "Projeler",
      all: "Hepsi",
      individual: "Kendi",
      team: "Ekip",
      source: "GitHub",
      stack: "Teknolojiler",
    },
    contact: { title: "İletişim", email: "E-posta", github: "GitHub", linkedin: "LinkedIn" },
    footer: { built: "Next.js ile yazıldı" },
  },
  en: {
    nav: {
      about: "About",
      projects: "Projects",
      contact: "Contact",
      theme: "Toggle theme",
      language: "Türkçeye geç",
    },
    hero: {
      role: "Computer Engineer",
      focus: ".NET · Python · Docker",
      place: "Erzincan, 2001",
      cta: "Projects",
    },
    about: {
      title: "About",
      bio: [
        "Hi, I'm Eyyüp Melih Yalçınkaya. I was born in Erzincan in 2001.",
        "I went to Erzincan Science High School, then graduated in Computer Engineering from Akdeniz University.",
        "The project I've enjoyed most so far is chat.akdeniz.edu.tr. Together with my teammates we built the first chat assistant in Turkey whose model runs on a university's own local AI server.",
        "I mostly work on backend and system optimization, but I describe myself as a bridge between AI and deterministic systems.",
        "I support Beşiktaş, and I'm into humour and music.",
      ],
      tools: "Used in these projects",
    },
    projects: {
      title: "Projects",
      all: "All",
      individual: "Mine",
      team: "Team",
      source: "GitHub",
      stack: "Stack",
    },
    contact: { title: "Contact", email: "Email", github: "GitHub", linkedin: "LinkedIn" },
    footer: { built: "Built with Next.js" },
  },
};

interface I18nContextType {
  locale: Locale;
  t: Translations;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("tr");
  const t = translations[locale];
  const toggleLocale = useCallback(() => {
    setLocale((prev) => (prev === "tr" ? "en" : "tr"));
  }, []);

  // Keep <html lang> in sync so text-transform and hyphenation follow the active language.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <I18nContext.Provider value={{ locale, t, setLocale, toggleLocale }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used within I18nProvider");
  return context;
}
