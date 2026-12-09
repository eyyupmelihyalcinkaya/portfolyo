"use client";

import { useState } from "react";
import Link from "next/link";
import { projects, Project } from "@/lib/projects";
import { useI18n } from "@/lib/i18n";
import { SectionHead } from "./SectionHead";
import { ChalkRule } from "./ChalkRule";

type Filter = "all" | "individual" | "team";

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const { locale, t, href } = useI18n();

  return (
    <li className="project">
      <span className="project__index label">{String(index + 1).padStart(2, "0")}</span>

      <div className="project__main">
        <h3 className="project__name">
          <span className="project__dot" aria-hidden="true" />
          <a
            href={project.githubUrl ?? project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-umami-event="project-title"
            data-umami-event-project={project.id}
          >
            {project.name}
          </a>
        </h3>
        <p className="project__desc">{project.description[locale]}</p>
        <ul className="project__features">
          {project.features[locale].map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>

      <dl className="project__meta">
        <dd className="label">
          {project.role[locale]}
          {project.repoOwner !== "eyyupmelihyalcinkaya" && <span className="label--dim"> · {project.repoOwner}</span>}
        </dd>
        <dt className="label label--dim">{t.projects.stack}</dt>
        <dd className="label">{project.technologies.join(" / ")}</dd>
        {project.caseStudy && (
          <dd>
            <Link
              className="project__link project__link--case label"
              href={href(project.caseStudy)}
              data-umami-event="project-case-study"
              data-umami-event-project={project.id}
            >
              {t.projects.caseStudy}
            </Link>
          </dd>
        )}
        {project.githubUrl && (
          <dd>
            <a
              className="project__link label"
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-umami-event="project-source"
              data-umami-event-project={project.id}
            >
              {t.projects.source} ↗
            </a>
          </dd>
        )}
        {project.liveUrl && (
          <dd>
            <a
              className="project__link label"
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-umami-event="project-live"
              data-umami-event-project={project.id}
            >
              {t.projects.live} ↗
            </a>
          </dd>
        )}
      </dl>

      <ChalkRule className="project__rule" variant={index + 2} />
    </li>
  );
}

export function Projects() {
  const { t } = useI18n();
  const [filter, setFilter] = useState<Filter>("all");

  const visible = filter === "all" ? projects : projects.filter((p) => p.category === filter);

  const filters: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: t.projects.all, count: projects.length },
    { key: "individual", label: t.projects.individual, count: projects.filter((p) => p.category === "individual").length },
    { key: "team", label: t.projects.team, count: projects.filter((p) => p.category === "team").length },
  ];

  return (
    <section id="projects" className="section projects">
      <SectionHead title={t.projects.title} variant={2} />

      <div className="filters" role="group" aria-label={t.projects.title}>
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`filter ${filter === f.key ? "filter--on" : ""}`}
            aria-pressed={filter === f.key}
          >
            <span className="filter__dot" aria-hidden="true" />
            {f.label}
            <sup className="label label--dim">{f.count}</sup>
          </button>
        ))}
      </div>

      <ol className="project-list">
        {visible.map((p) => (
          <ProjectRow key={p.id} project={p} index={projects.indexOf(p)} />
        ))}
      </ol>
    </section>
  );
}
