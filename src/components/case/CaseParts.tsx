"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { ChalkRule } from "../ChalkRule";

export type Theory = { title: string; items: [string, string][] };

const UI = {
  tr: { back: "Projelere dön", repo: "Kaynak kod", live: "Canlı sistem", theory: "Teorik arka plan", hint: "isteyene" },
  en: { back: "Back to projects", repo: "Source code", live: "Live system", theory: "Theory", hint: "if you're curious" },
};

/** Title block shared by every project page: back link, name, lede, jump links, repo link. */
export function CaseHero({
  title,
  lede,
  focus,
  repo,
  live,
}: {
  title: string;
  lede: string;
  focus: [string, string][];
  /** Public repository; omit for private code and pass `live` instead. */
  repo?: string;
  live?: string;
}) {
  const { locale, href } = useI18n();
  const ui = UI[locale];
  return (
    <header className="section case-hero">
      <Link href={href("/#projects")} className="case-back label">
        <span aria-hidden="true">‹ </span>
        {ui.back}
      </Link>
      <h1 className="case-hero__title chalk-type">{title}</h1>
      <ChalkRule className="case-hero__rule" variant={1} />
      <p className="case-hero__lede">{lede}</p>
      <ul className="case-focus">
        {focus.map(([anchor, label]) => (
          <li key={anchor}>
            <a href={anchor}>{label}</a>
          </li>
        ))}
      </ul>
      <p className="case-repo">
        <a
          className="project__link label"
          href={repo ?? live}
          target="_blank"
          rel="noopener noreferrer"
          data-umami-event={repo ? "case-source" : "case-live"}
          data-umami-event-project={title}
        >
          {repo ? ui.repo : ui.live} ↗
        </a>
      </p>
    </header>
  );
}

/** Collapsed background reading under each section, for readers who want the theory. */
export function TheoryDrawer({ theory }: { theory: Theory }) {
  const { locale } = useI18n();
  const ui = UI[locale];
  return (
    <details className="theory">
      <summary>
        {ui.theory}: {theory.title}
        <span>{ui.hint}</span>
      </summary>
      <div className="theory__body">
        {theory.items.map(([h, p]) => (
          <div key={h}>
            <h4>{h}</h4>
            <p>{p}</p>
          </div>
        ))}
      </div>
    </details>
  );
}
