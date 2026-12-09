"use client";

import { useI18n } from "@/lib/i18n";
import { Logo } from "./Logo";
import { ChalkRule } from "./ChalkRule";

export function Hero() {
  const { t } = useI18n();

  return (
    <section id="top" className="hero">
      <div className="hero__mark">
        <Logo animate swing />
      </div>

      <div className="hero__text">
        <div className="hero__stand">
          <p className="label hero__place">{t.hero.place}</p>
          <h1 className="hero__name chalk-type">
            Eyyüp Melih{" "}
            <br />
            <em>Yalçınkaya</em>
          </h1>
        </div>
        <ChalkRule className="hero__rule" variant={1} />
        <p className="hero__role">{t.hero.role}</p>
        <p className="label">{t.hero.focus}</p>
      </div>

      <a href="#projects" className="hero__cta label" data-umami-event="hero-cta">
        <span className="hero__cta-thread" aria-hidden="true" />
        {t.hero.cta}
      </a>
    </section>
  );
}
