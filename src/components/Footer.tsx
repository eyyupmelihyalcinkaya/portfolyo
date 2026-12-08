"use client";

import { useI18n } from "@/lib/i18n";
import { Logo } from "./Logo";

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="footer">
      <Logo className="footer__mark" />
      <p className="label label--dim">
        © {new Date().getFullYear()} Eyyüp Melih Yalçınkaya · {t.footer.built}
      </p>
    </footer>
  );
}
