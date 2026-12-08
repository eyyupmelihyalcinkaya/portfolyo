"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Navbar() {
  const { t, href } = useI18n();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: href("/#about"), label: t.nav.about },
    { href: href("/#projects"), label: t.nav.projects },
    { href: href("/#contact"), label: t.nav.contact },
  ];

  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""}`}>
      <a href="#top" className="nav__mark" aria-label="Eyyüp Melih Yalçınkaya">
        <Logo />
      </a>
      <nav className="nav__links">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="nav__link">
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="nav__tools">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </header>
  );
}
