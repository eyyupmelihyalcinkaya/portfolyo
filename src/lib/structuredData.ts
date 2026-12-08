import { PERSON, SITE, SITE_URL, SiteLocale, caseStudyBySlug, caseStudyPath, localePath } from "./site";
import { projects } from "./projects";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const lang = (l: SiteLocale) => (l === "en" ? "en-US" : "tr-TR");
const abs = (l: SiteLocale, path: string) => `${SITE_URL}${localePath(l, path) === "/" ? "" : localePath(l, path)}`;

export function personSchema(locale: SiteLocale = "tr") {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PERSON.name,
    alternateName: PERSON.alternateNames,
    url: SITE_URL,
    // Turkish image routes carry a build hash (route group); the English ones have stable URLs
    image: `${SITE_URL}/en/opengraph-image`,
    jobTitle: PERSON.jobTitle[locale],
    description: locale === "en" ? SITE.descriptionEn : SITE.description,
    homeLocation: { "@type": "Place", name: `${PERSON.hometown}, Türkiye` },
    alumniOf: PERSON.alumniOf.map((name) => ({ "@type": "EducationalOrganization", name })),
    knowsAbout: PERSON.knowsAbout,
    knowsLanguage: ["tr", "en"],
    sameAs: [PERSON.github, PERSON.linkedin],
  };
}

export function homeSchema(locale: SiteLocale = "tr") {
  const en = locale === "en";
  const url = abs(locale, "/");
  return {
    "@context": "https://schema.org",
    "@graph": [
      personSchema(locale),
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: SITE.name,
        description: SITE.description,
        inLanguage: ["tr-TR", "en-US"],
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "ProfilePage",
        "@id": `${url}#profile`,
        url,
        name: en ? SITE.titleEn : SITE.title,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
        inLanguage: lang(locale),
      },
      {
        "@type": "ItemList",
        name: en ? "Projects" : "Projeler",
        itemListElement: projects.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "SoftwareSourceCode",
            name: p.name,
            description: p.description[locale],
            ...(p.githubUrl ? { codeRepository: p.githubUrl } : {}),
            ...(p.liveUrl ? { sameAs: p.liveUrl } : {}),
            programmingLanguage: p.technologies,
            ...(p.caseStudy ? { url: abs(locale, p.caseStudy) } : {}),
            ...(p.category === "individual" ? { author: { "@id": PERSON_ID } } : { contributor: { "@id": PERSON_ID } }),
          },
        })),
      },
    ],
  };
}

export function caseStudySchema(locale: SiteLocale, slug: string) {
  const cs = caseStudyBySlug(slug)!;
  const en = locale === "en";
  const url = abs(locale, caseStudyPath(slug));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        headline: cs.title[locale],
        description: cs.description[locale],
        url,
        image: `${SITE_URL}/en${caseStudyPath(slug)}/opengraph-image`,
        inLanguage: lang(locale),
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        about: cs.about,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: en ? "Home" : "Ana sayfa", item: abs(locale, "/") },
          { "@type": "ListItem", position: 2, name: en ? "Projects" : "Projeler", item: abs(locale, "/#projects") },
          { "@type": "ListItem", position: 3, name: cs.name, item: url },
        ],
      },
      personSchema(locale),
    ],
  };
}
