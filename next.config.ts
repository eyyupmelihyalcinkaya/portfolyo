import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Umami (src/components/Analytics.tsx) loads its script from Umami Cloud, or from the
// host in NEXT_PUBLIC_UMAMI_SCRIPT_URL, and sends events to Umami Cloud's API gateway.
const umamiScriptOrigin = new URL(process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL ?? "https://cloud.umami.is/script.js").origin;
const umamiOrigins = [...new Set([umamiScriptOrigin, "https://cloud.umami.is", "https://api-gateway.umami.dev"])].join(" ");

// Fonts and the Vercel Analytics / Speed Insights scripts (/_vercel/*) are served from this
// origin; Umami is the only third party. Pages are prerendered, so per-request nonces aren't
// available: Next.js's inline bootstrap scripts and the theme script need 'unsafe-inline'.
// Dev mode also needs eval, and Vercel Analytics loads its debug script from vercel-scripts.com.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${umamiOrigins}${isDev ? " 'unsafe-eval' https://va.vercel-scripts.com" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${umamiOrigins}${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
