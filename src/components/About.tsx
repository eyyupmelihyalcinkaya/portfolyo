"use client";

import { useI18n } from "@/lib/i18n";
import { projects } from "@/lib/projects";
import { SectionHead } from "./SectionHead";

// Every technology that appears in at least one project, most frequent first.
const tools = Object.entries(
  projects
    .flatMap((p) => p.technologies)
    .reduce<Record<string, number>>((acc, tech) => {
      acc[tech] = (acc[tech] ?? 0) + 1;
      return acc;
    }, {})
)
  .sort((a, b) => b[1] - a[1])
  .map(([tech]) => tech);

const SITE = "chat.akdeniz.edu.tr";

// Turns the bare domain in a paragraph into a link.
function withSiteLink(text: string) {
  const i = text.indexOf(SITE);
  if (i === -1) return text;
  return (
    <>
      {text.slice(0, i)}
      <a className="about__link" href={`https://${SITE}`} target="_blank" rel="noopener noreferrer" data-umami-event="about-chatbot-live">
        {SITE}
      </a>
      {text.slice(i + SITE.length)}
    </>
  );
}

export function About() {
  const { t } = useI18n();

  return (
    <section id="about" className="section about">
      <SectionHead title={t.about.title} variant={0} />

      <div className="about__body">
        <p className="about__lead">{t.about.bio[0]}</p>
        {t.about.bio.slice(1).map((para) => (
          <p key={para} className="about__text">
            {withSiteLink(para)}
          </p>
        ))}
      </div>

      <div className="about__tools">
        <p className="label label--dim">{t.about.tools}</p>
        <ul className="tools">
          {tools.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
