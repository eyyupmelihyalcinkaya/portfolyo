"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type Locale = "tr" | "en";

interface NavTranslations {
  about: string;
  projects: string;
  contact: string;
}

interface HeroTranslations {
  greeting: string;
  title: string;
  subtitle: string;
  cta: string;
}

interface AboutStatsTranslations {
  projects: string;
  languages: string;
  experience: string;
}

interface AboutTranslations {
  title: string;
  bio: string;
  stats: AboutStatsTranslations;
}

interface ProjectsTranslations {
  title: string;
  all: string;
  individual: string;
  team: string;
  viewGithub: string;
  owner: string;
  contributor: string;
}

interface ContactTranslations {
  title: string;
  subtitle: string;
  email: string;
  github: string;
  linkedin: string;
}

interface FooterTranslations {
  madeWith: string;
  rights: string;
}

interface Translations {
  nav: NavTranslations;
  hero: HeroTranslations;
  about: AboutTranslations;
  projects: ProjectsTranslations;
  contact: ContactTranslations;
  footer: FooterTranslations;
}

const translations: Record<Locale, Translations> = {
  tr: {
    nav: {
      about: "Hakkımda",
      projects: "Projeler",
      contact: "İletişim",
    },
    hero: {
      greeting: "Merhaba, ben",
      title: "Bilgisayar Mühendisi",
      subtitle: "Yazılım geliştirme ve teknoloji tutkusuyla tam zamanlı öğrenen",
      cta: "Projelerime Göz At",
    },
    about: {
      title: "Hakkımda",
      bio: "2001 yılında Erzincan'da doğdum, büyüdüm, geliştim ve Bilgisayar Mühendisi oldum. Backend geliştirme, mikro servis mimarisi ve otomasyon sistemleri üzerine çalışıyorum. Açık kaynak dünyasına katkıda bulunmaktan ve yeni teknolojiler öğrenmekten keyif alıyorum.",
      stats: {
        projects: "Proje",
        languages: "Teknoloji",
        experience: "Yıl Deneyim",
      },
    },
    projects: {
      title: "Projeler",
      all: "Tümü",
      individual: "Bireysel",
      team: "Takım",
      viewGithub: "GitHub'da Görüntüle",
      owner: "Sahip",
      contributor: "Katkı Sağlayan",
    },
    contact: {
      title: "İletişim",
      subtitle: "Benimle iletişime geçmekten çekinmeyin",
      email: "E-posta",
      github: "GitHub",
      linkedin: "LinkedIn",
    },
    footer: {
      madeWith: "ile yapıldı",
      rights: "Tüm hakları saklıdır.",
    },
  },
  en: {
    nav: {
      about: "About",
      projects: "Projects",
      contact: "Contact",
    },
    hero: {
      greeting: "Hi, I'm",
      title: "Computer Engineer",
      subtitle: "Full-time learner with a passion for software development and technology",
      cta: "View My Projects",
    },
    about: {
      title: "About Me",
      bio: "Born in Erzincan in 2001, I grew up, developed myself, and became a Computer Engineer. I work on backend development, microservices architecture, and automation systems. I enjoy contributing to open source and learning new technologies.",
      stats: {
        projects: "Projects",
        languages: "Technologies",
        experience: "Years Exp.",
      },
    },
    projects: {
      title: "Projects",
      all: "All",
      individual: "Individual",
      team: "Team",
      viewGithub: "View on GitHub",
      owner: "Owner",
      contributor: "Contributor",
    },
    contact: {
      title: "Contact",
      subtitle: "Feel free to reach out to me",
      email: "Email",
      github: "GitHub",
      linkedin: "LinkedIn",
    },
    footer: {
      madeWith: "made with",
      rights: "All rights reserved.",
    },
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