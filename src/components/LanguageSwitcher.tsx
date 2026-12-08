"use client";

import { useI18n } from "@/lib/i18n";

export function LanguageSwitcher() {
  const { locale, toggleLocale, t } = useI18n();

  return (
    <button onClick={toggleLocale} className="tool" aria-label={t.nav.language} title={t.nav.language}>
      <span className={locale === "tr" ? "tool__on" : ""}>TR</span>
      <span className="tool__sep">/</span>
      <span className={locale === "en" ? "tool__on" : ""}>EN</span>
    </button>
  );
}
