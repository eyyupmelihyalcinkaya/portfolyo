import { ogImage, OG_SIZE } from "@/lib/ogImage";
import { CASE_STUDIES, PERSON, caseStudyBySlug } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Proje vaka çalışması";

export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cs = caseStudyBySlug(slug)!;
  return ogImage({
    eyebrow: `${PERSON.name} · vaka çalışması`,
    title: cs.name,
    lines: [cs.ogLines.tr, cs.ogLines.tr2],
  });
}
