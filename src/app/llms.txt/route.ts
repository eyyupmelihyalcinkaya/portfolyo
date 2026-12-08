import { CASE_STUDIES, PERSON, SITE, SITE_URL, caseStudyPath } from "@/lib/site";
import { projects } from "@/lib/projects";

// llms.txt: a plain-text summary that AI assistants can read and cite (https://llmstxt.org)
export const dynamic = "force-static";

export function GET() {
  const lines = [
    `# ${PERSON.name}`,
    "",
    `> ${SITE.descriptionEn}`,
    "",
    `${PERSON.name} (${PERSON.alternateNames[0]}) is a ${PERSON.jobTitle.en.toLowerCase()} from ${PERSON.hometown}, Türkiye: Erzincan Science High School, then a Computer Engineering degree from Akdeniz University. Main focus: backend and system optimisation, described in their own words as a bridge between AI and deterministic systems.`,
    "",
    "Member of the team behind chat.akdeniz.edu.tr, a chat assistant whose model is served from Akdeniz University's own local AI server. Contributions: a Redis HNSW semantic cache, a RabbitMQ request queue with retry and dead letter queues, token streaming over Redis Streams and SSE, and the move of document vectors from pgvector to Qdrant.",
    "",
    "## Pages",
    "",
    `- [Portfolio home, English](${SITE_URL}/en): about, projects and contact`,
    `- [Portfolio home, Turkish](${SITE_URL}/)`,
    ...CASE_STUDIES.flatMap((c) => [
      `- [${c.name} case study, English](${SITE_URL}/en${caseStudyPath(c.slug)}): ${c.description.en}`,
      `- [${c.name} case study, Turkish](${SITE_URL}${caseStudyPath(c.slug)})`,
    ]),
    "",
    "## Projects",
    "",
    ...projects.map(
      (p) =>
        `- [${p.name}](${p.caseStudy ? `${SITE_URL}/en${p.caseStudy}` : p.githubUrl ?? p.liveUrl}): ${p.description.en} Stack: ${p.technologies.join(", ")}.${p.liveUrl ? ` Live: ${p.liveUrl}.` : ""} ${
          p.category === "individual" ? "Own project." : `Team project (${p.repoOwner}).`
        }`,
    ),
    "",
    "## Skills",
    "",
    PERSON.knowsAbout.join(", "),
    "",
    "## Contact",
    "",
    `- GitHub: ${PERSON.github}`,
    `- LinkedIn: ${PERSON.linkedin}`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
