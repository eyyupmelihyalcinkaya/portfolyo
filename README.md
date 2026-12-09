# melihyalcinkaya.com

Source of [melihyalcinkaya.com](https://melihyalcinkaya.com), the portfolio of Eyyüp Melih Yalçınkaya, a backend engineer working on .NET, Python and the infrastructure behind RAG/LLM systems.

The site is not a list of project cards. Each project has a case study page with small interactive demos that show how the system works, built as React components in the page itself:

| Case study | What you can try in the page |
| --- | --- |
| [Akdeniz CSE Chatbot](https://melihyalcinkaya.com/en/projects/akdeniz-cse-chatbot) | Semantic cache playground, RabbitMQ retry / dead letter queue simulation, the request path through Redis Streams |
| [Vaultpane](https://melihyalcinkaya.com/en/projects/vaultpane) | Docker auto-discovery, the sanitizer that keeps raw data away from AI providers, Redis `SCAN` vs `KEYS` |
| [Public Transportation Management](https://melihyalcinkaya.com/en/projects/public-transportation) | API gateway pipeline, event-driven card payment, vehicle position simulation with haversine and bearing |
| [Vefat Takip Sistemi](https://melihyalcinkaya.com/en/projects/vefat-takip) | Parsing list and detail pages, the scheduled scraping pipeline |
| [Traffic CVD](https://melihyalcinkaya.com/en/projects/traffic-cvd) | Machado colour-blindness simulation and daltonization, running in the browser |
| [Automated Task Scheduler](https://melihyalcinkaya.com/en/projects/task-scheduler) | Sequential, parallel and conditional task bundles, fixed-delay vs fixed-rate |

## Stack

- [Next.js](https://nextjs.org) (App Router), React, TypeScript, Tailwind CSS
- Turkish at `/` and English at `/en`, with `hreflang` alternates on every page (`x-default` points to English)
- Generated Open Graph images per page, JSON-LD structured data, `sitemap.xml`, `robots.txt` and [`/llms.txt`](https://melihyalcinkaya.com/llms.txt) for AI crawlers
- Security headers and a Content Security Policy in [`next.config.ts`](next.config.ts)
- Cookieless analytics: Vercel Web Analytics, Speed Insights and (optionally) Umami
- Self-hosted fonts through [Fontsource](https://fontsource.org) (SIL OFL): Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono
- Deployed on Vercel

## Project layout

```
src/
  app/(tr)/           Turkish pages
  app/en/             English pages
  app/llms.txt/       plain-text summary for LLM crawlers
  components/         home page sections
  components/case/    case study pages and their interactive demos
  lib/site.ts         site URL, person details, case study metadata, locale helpers
  lib/projects.ts     project list shown on the home page
  lib/seo.ts          page metadata
  lib/structuredData.ts  JSON-LD
```

To add a case study: add its metadata to `CASE_STUDIES` in `src/lib/site.ts`, write the page body under `src/components/case/`, and link it from the project in `src/lib/projects.ts`. The sitemap and both language routes pick it up from there.

## Running locally

Requires Node.js 20 or later.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run lint
```

## Environment variables

All are optional.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Overrides the canonical domain, e.g. for a preview deployment |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Enables Umami click tracking |
| `NEXT_PUBLIC_UMAMI_SCRIPT_URL` | Self-hosted Umami script, instead of Umami Cloud |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console verification token |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Bing Webmaster Tools verification token |

## Contact

- GitHub: [@eyyupmelihyalcinkaya](https://github.com/eyyupmelihyalcinkaya)
- LinkedIn: [Eyyüp Melih Yalçınkaya](https://www.linkedin.com/in/eyy%C3%BCp-melih-yal%C3%A7%C4%B1nkaya-3347a2256/)

## License

[Apache License 2.0](LICENSE)
