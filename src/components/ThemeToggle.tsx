"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";

/** A chalk circle: filled on the dark board, hollow on paper. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useI18n();
  const [mounted, setMounted] = useState(false);

  // next-themes only knows the theme after hydration.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  const dark = mounted ? resolvedTheme === "dark" : true;

  return (
    <button
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="tool tool--theme"
      aria-label={t.nav.theme}
      title={t.nav.theme}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <g filter="url(#chalk)">
          <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M12 4 A8 8 0 0 1 12 20 Z" fill={dark ? "currentColor" : "none"} />
        </g>
      </svg>
    </button>
  );
}
