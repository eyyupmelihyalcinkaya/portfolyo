import type { ReactNode } from "react";
import "@fontsource/atkinson-hyperlegible-next/400.css";
import "@fontsource/atkinson-hyperlegible-next/400-italic.css";
import "@fontsource/atkinson-hyperlegible-next/600.css";
import "@fontsource/atkinson-hyperlegible-mono/400.css";
import "../app/globals.css";
import { ThemeProvider } from "./ThemeProvider";
import { I18nProvider, Locale } from "@/lib/i18n";
import { ChalkDefs } from "./ChalkDefs";
import { Analytics } from "./Analytics";

/** The <html> document shared by the Turkish and English root layouts. */
export function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <ChalkDefs />
        <ThemeProvider>
          <I18nProvider locale={locale}>{children}</I18nProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
