import Script from "next/script";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/**
 * Visitor analytics, all cookieless:
 * - Vercel Web Analytics: page views, referrers (including chatgpt.com, perplexity.ai), countries, devices
 * - Vercel Speed Insights: real-user Core Web Vitals
 * - Umami: click events, from the data-umami-event attributes on links and buttons.
 *   Loaded only when NEXT_PUBLIC_UMAMI_WEBSITE_ID is set (the website ID from Umami Cloud).
 */
const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const UMAMI_SRC = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL ?? "https://cloud.umami.is/script.js";

export function Analytics() {
  return (
    <>
      <VercelAnalytics />
      <SpeedInsights />
      {UMAMI_ID && (
        <Script
          src={UMAMI_SRC}
          data-website-id={UMAMI_ID}
          data-domains="melihyalcinkaya.com"
          strategy="afterInteractive"
        />
      )}
    </>
  );
}
