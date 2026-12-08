import type { Metadata, Viewport } from "next";
import { PERSON, SITE, SITE_URL, SiteLocale, caseStudyBySlug, caseStudyPath, languageAlternates, localePath } from "./site";

/** Site-wide metadata for one language; each root layout passes its own locale. */
export function rootMetadata(locale: SiteLocale): Metadata {
  const en = locale === "en";
  const title = en ? SITE.titleEn : SITE.title;
  const description = en ? SITE.descriptionEn : SITE.description;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${PERSON.name}` },
    description,
    keywords: en ? SITE.keywordsEn : SITE.keywords,
    applicationName: SITE.name,
    authors: [{ name: PERSON.name, url: SITE_URL }],
    creator: PERSON.name,
    publisher: PERSON.name,
    alternates: { canonical: localePath(locale, "/"), languages: languageAlternates("/") },
    openGraph: {
      type: "profile",
      url: localePath(locale, "/"),
      siteName: SITE.name,
      title,
      description,
      locale: en ? "en_US" : "tr_TR",
      alternateLocale: [en ? "tr_TR" : "en_US"],
      firstName: "Eyyüp Melih",
      lastName: "Yalçınkaya",
    },
    twitter: { card: "summary_large_image", title, description },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
      other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : undefined,
    },
    category: "technology",
  };
}

export function caseStudyMetadata(locale: SiteLocale, slug: string): Metadata {
  const cs = caseStudyBySlug(slug);
  if (!cs) return {};
  const path = caseStudyPath(slug);
  const title = cs.title[locale];
  const description = cs.description[locale];
  return {
    title: cs.shortTitle[locale],
    description,
    keywords: [...cs.keywords, PERSON.name],
    alternates: { canonical: localePath(locale, path), languages: languageAlternates(path) },
    openGraph: {
      type: "article",
      url: localePath(locale, path),
      title,
      description,
      authors: [PERSON.name],
      locale: locale === "en" ? "en_US" : "tr_TR",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export const siteViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#1a1b1d" },
    { media: "(prefers-color-scheme: light)", color: "#f2f0eb" },
  ],
};
