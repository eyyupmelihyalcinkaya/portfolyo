"use client";

import { useI18n } from "@/lib/i18n";

export function Hero() {
  const { t } = useI18n();

  return (
    <section
      id="hero"
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950" />
      <div className="absolute inset-0 opacity-30 dark:opacity-20">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-indigo-400 rounded-full filter blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-cyan-400 rounded-full filter blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
        <div className="mb-6 inline-block">
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 mx-auto flex items-center justify-center text-white text-4xl md:text-5xl font-bold shadow-xl">
            EMY
          </div>
        </div>

        <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 mb-2">
          {t.hero.greeting}
        </p>
        <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-indigo-600 to-cyan-600 dark:from-indigo-400 dark:to-cyan-400 bg-clip-text text-transparent">
          Eyyup Melih Yalcinkaya
        </h1>
        <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-300 font-medium mb-4">
          {t.hero.title}
        </p>
        <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-xl mx-auto">
          {t.hero.subtitle}
        </p>

        <div className="flex items-center justify-center gap-4">
          <a
            href="#projects"
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 text-white rounded-full font-medium transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
          >
            {t.hero.cta}
          </a>
          <a
            href="https://github.com/eyyupmelihyalcinkaya"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 border-2 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-full font-medium hover:border-indigo-500 dark:hover:border-indigo-400 transition-all duration-200"
          >
            GitHub
          </a>
        </div>

        <div className="mt-12 animate-bounce">
          <svg className="w-6 h-6 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </div>
    </section>
  );
}