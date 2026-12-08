import { notFound } from "next/navigation";
import { CaseStudyPage } from "@/components/case/CaseStudyPage";
import { caseStudyMetadata } from "@/lib/seo";
import { CASE_STUDIES, caseStudyBySlug } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return caseStudyMetadata("tr", slug);
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  if (!caseStudyBySlug(slug)) notFound();
  return <CaseStudyPage locale="tr" slug={slug} />;
}
