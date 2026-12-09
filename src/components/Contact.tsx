"use client";

import { useI18n } from "@/lib/i18n";
import { SectionHead } from "./SectionHead";

const EMAIL = "eyupyalcinkayaa@gmail.com";
const GITHUB = "eyyupmelihyalcinkaya";
const LINKEDIN_URL = "https://www.linkedin.com/in/eyy%C3%BCp-melih-yal%C3%A7%C4%B1nkaya-3347a2256/";

export function Contact() {
  const { t } = useI18n();

  return (
    <section id="contact" className="section contact">
      <SectionHead title={t.contact.title} variant={3} />

      <ul className="contact__list">
        <li>
          <span className="label label--dim">{t.contact.email}</span>
          <a className="contact__link" href={`mailto:${EMAIL}`} data-umami-event="contact-email">
            {EMAIL}
          </a>
        </li>
        <li>
          <span className="label label--dim">{t.contact.github}</span>
          <a className="contact__link" href={`https://github.com/${GITHUB}`} target="_blank" rel="noopener noreferrer" data-umami-event="contact-github">
            github.com/{GITHUB}
          </a>
        </li>
        <li>
          <span className="label label--dim">{t.contact.linkedin}</span>
          <a className="contact__link" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" data-umami-event="contact-linkedin">
            linkedin.com/in/eyyüp-melih-yalçınkaya
          </a>
        </li>
      </ul>
    </section>
  );
}
