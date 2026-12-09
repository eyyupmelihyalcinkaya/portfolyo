import type { MetadataRoute } from "next";
import { CASE_STUDIES, SITE_URL, SiteLocale, caseStudyPath, localePath } from "@/lib/site";

const abs = (l: SiteLocale, path: string) => `${SITE_URL}${localePath(l, path) === "/" ? "" : localePath(l, path)}`;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    ...CASE_STUDIES.map((c) => ({ path: caseStudyPath(c.slug), priority: 0.8 })),
  ];
  // every page is listed in both languages, each pointing at its counterpart (hreflang)
  return [
    ...pages.flatMap(({ path, priority }) =>
      (["tr", "en"] as SiteLocale[]).map((l) => ({
        url: abs(l, path),
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: l === "tr" ? priority : Math.round((priority - 0.1) * 10) / 10,
        alternates: { languages: { tr: abs("tr", path), en: abs("en", path), "x-default": abs("en", path) } },
      })),
    ),
    { url: `${SITE_URL}/llms.txt`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];
}
