"use client";

import { useI18n } from "@/lib/i18n";

export function About() {
  const { t } = useI18n();

  const stats = [
    { value: "6+", label: t.about.stats.projects },
    { value: "8+", label: t.about.stats.languages },
    { value: "2+", label: t.about.stats.experience },
  ];

  return (
    <section id="about" className="py-20 px-4 bg-white dark:bg-gray-950">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 bg-gradient-to-r from-indigo-600 to-cyan-600 dark:from-indigo-400 dark:to-cyan-400 bg-clip-text text-transparent">
          {t.about.title}
        </h2>

        <div className="grid md:grid-cols-3 gap-8 items-center">
          <div className="md:col-span-2">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              {t.about.bio}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {["C#", "Python", "TypeScript", ".NET", "Docker", "PostgreSQL", "Flask", "YOLO"].map(
                (tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 text-sm bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full"
                  >
                    {tech}
                  </span>
                )
              )}
            </div>
          </div>

          <div className="space-y-6">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="text-center p-4 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800"
              >
                <div className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-600 dark:from-indigo-400 dark:to-cyan-400 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}