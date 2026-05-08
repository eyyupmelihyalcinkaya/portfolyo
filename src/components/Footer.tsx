"use client";

import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="py-8 px-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          &copy; {new Date().getFullYear()} Eyyup Melih Yalcinkaya. {t.footer.rights}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-500">
          {t.footer.madeWith} &hearts; & React
        </p>
      </div>
    </footer>
  );
}