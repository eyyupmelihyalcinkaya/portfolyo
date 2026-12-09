/**
 * One place for everything search engines and AI crawlers read about the site.
 * NEXT_PUBLIC_SITE_URL overrides the domain (e.g. for a preview deployment).
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://melihyalcinkaya.com").replace(/\/$/, "");

export const PERSON = {
  name: "Eyyüp Melih Yalçınkaya",
  // spellings people type without Turkish characters
  alternateNames: ["Eyyup Melih Yalcinkaya", "Melih Yalçınkaya", "Melih Yalcinkaya"],
  jobTitle: { tr: "Bilgisayar Mühendisi", en: "Computer Engineer" },
  hometown: "Erzincan",
  github: "https://github.com/eyyupmelihyalcinkaya",
  linkedin: "https://www.linkedin.com/in/eyy%C3%BCp-melih-yal%C3%A7%C4%B1nkaya-3347a2256/",
  alumniOf: ["Akdeniz Üniversitesi", "Erzincan Fen Lisesi"],
  knowsAbout: [
    "Backend geliştirme",
    "C#",
    ".NET",
    "Python",
    "FastAPI",
    "Docker",
    "RabbitMQ",
    "Redis",
    "Qdrant",
    "PostgreSQL",
    "Retrieval-Augmented Generation (RAG)",
    "Semantic caching",
    "Sistem optimizasyonu",
  ],
};

export const SITE = {
  name: PERSON.name,
  title: `${PERSON.name} | Bilgisayar Mühendisi, Backend Geliştirici`,
  titleEn: `${PERSON.name} | Computer Engineer, Backend Developer`,
  description:
    "Eyyüp Melih Yalçınkaya: Akdeniz Üniversitesi mezunu bilgisayar mühendisi. .NET, Python, Docker ile backend ve sistem optimizasyonu; Akdeniz Üniversitesi'nin RAG tabanlı sohbet asistanında semantic cache, RabbitMQ kuyruğu ve Redis Streams.",
  descriptionEn:
    "Eyyüp Melih Yalçınkaya is a computer engineer (Akdeniz University) working on backend and system optimisation with .NET, Python and Docker, including the semantic cache, RabbitMQ queue and Redis Streams of Akdeniz University's RAG chat assistant.",
  keywords: [
    "Eyyüp Melih Yalçınkaya",
    "Eyyup Melih Yalcinkaya",
    "bilgisayar mühendisi",
    "backend geliştirici",
    ".NET geliştirici",
    "Python FastAPI",
    "RAG",
    "semantic cache",
    "RabbitMQ",
    "Redis Streams",
    "Qdrant",
    "Akdeniz Üniversitesi",
    "Erzincan",
    "portfolyo",
  ],
  keywordsEn: [
    "Eyyüp Melih Yalçınkaya",
    "Eyyup Melih Yalcinkaya",
    "computer engineer",
    "backend developer",
    ".NET developer",
    "Python FastAPI",
    "RAG",
    "semantic cache",
    "RabbitMQ",
    "Redis Streams",
    "Qdrant",
    "Akdeniz University",
    "Türkiye",
    "portfolio",
  ],
};

type L = { tr: string; en: string };
export type CaseStudyMeta = {
  slug: string;
  name: string;
  title: L;
  shortTitle: L;
  description: L;
  ogLines: L & { tr2: string; en2: string };
  keywords: string[];
  about: string[];
};

/** Every in-site project page. The page body for each slug lives in components/case. */
export const CASE_STUDIES: CaseStudyMeta[] = [
  {
    slug: "akdeniz-cse-chatbot",
    name: "Akdeniz CSE Chatbot",
    title: {
      tr: "Akdeniz CSE Chatbot: semantic cache, RabbitMQ kuyruğu ve Redis Streams",
      en: "Akdeniz CSE Chatbot: semantic cache, RabbitMQ queue and Redis Streams",
    },
    shortTitle: { tr: "Akdeniz CSE Chatbot vaka çalışması", en: "Akdeniz CSE Chatbot case study" },
    description: {
      tr: "Akdeniz Üniversitesi'nin RAG tabanlı sohbet asistanında Eyyüp Melih Yalçınkaya'nın geliştirdiği parçaların interaktif anlatımı: Redis HNSW semantic cache, RabbitMQ retry ve dead letter kuyruğu, Redis Streams ile token akışı, pgvector'den Qdrant'a geçiş.",
      en: "An interactive walkthrough of the parts Eyyüp Melih Yalçınkaya built in Akdeniz University's RAG chat assistant: a Redis HNSW semantic cache, a RabbitMQ queue with retry and dead letter queues, token streaming over Redis Streams, and the move from pgvector to Qdrant.",
    },
    ogLines: {
      tr: "Semantic cache, RabbitMQ kuyruğu,",
      tr2: "Redis Streams ve Qdrant geçişi",
      en: "Semantic cache, RabbitMQ queue,",
      en2: "Redis Streams and the Qdrant migration",
    },
    keywords: ["semantic cache", "RabbitMQ dead letter queue", "Redis Streams", "Qdrant", "pgvector", "RAG", "HNSW", "Akdeniz CSE Chatbot"],
    about: ["Retrieval-Augmented Generation", "Semantic caching", "RabbitMQ", "Redis Streams", "Qdrant"],
  },
  {
    slug: "vaultpane",
    name: "Vaultpane",
    title: {
      tr: "Vaultpane: Docker'daki veritabanlarını otomatik bulan ve içini gösteren panel",
      en: "Vaultpane: a panel that finds the databases in Docker and shows what's inside",
    },
    shortTitle: { tr: "Vaultpane vaka çalışması", en: "Vaultpane case study" },
    description: {
      tr: "Eyyüp Melih Yalçınkaya'nın geliştirdiği Vaultpane'in interaktif anlatımı: Docker üzerinden PostgreSQL, MySQL, Redis ve RabbitMQ keşfi, ham veriyi yapay zekâya göndermeyen sanitizer katmanı, Redis'te KEYS yerine SCAN ve WebSocket ile canlı metrikler.",
      en: "An interactive walkthrough of Vaultpane by Eyyüp Melih Yalçınkaya: discovering PostgreSQL, MySQL, Redis and RabbitMQ through Docker, a sanitizer layer that keeps raw data away from AI providers, SCAN instead of KEYS in Redis, and live metrics over WebSocket.",
    },
    ogLines: {
      tr: "Docker keşfi, veri sızdırmayan AI analizi,",
      tr2: "Redis SCAN ve canlı metrikler",
      en: "Docker discovery, AI analysis without raw data,",
      en2: "Redis SCAN and live metrics",
    },
    keywords: ["Vaultpane", "Docker auto-discovery", "Redis SCAN vs KEYS", "pg_stat_statements", "RabbitMQ dead letter", "BYOK AI", "data sanitization", "FastAPI WebSocket"],
    about: ["Docker", "Redis", "PostgreSQL", "RabbitMQ", "FastAPI", "WebSocket", "Data minimisation"],
  },
  {
    slug: "public-transportation",
    name: "Public Transportation Management",
    title: {
      tr: "Public Transportation Management: API gateway, olay tabanlı ödeme ve GPS simülasyonu",
      en: "Public Transportation Management: API gateway, event-driven payments and GPS simulation",
    },
    shortTitle: { tr: "Toplu taşıma yönetimi vaka çalışması", en: "Public transport management case study" },
    description: {
      tr: "Eyyüp Melih Yalçınkaya'nın .NET 8 ile yazdığı toplu taşıma sisteminin interaktif anlatımı: API gateway kontrolleri, RabbitMQ ile olay tabanlı kart ödemesi, haversine ve bearing ile araç konum simülasyonu, Clean Architecture, CQRS ve rol-menü bazlı yetki.",
      en: "An interactive walkthrough of Eyyüp Melih Yalçınkaya's .NET 8 public transport system: API gateway checks, event-driven card payments over RabbitMQ, vehicle position simulation with haversine and bearing, Clean Architecture, CQRS and role-and-menu permissions.",
    },
    ogLines: {
      tr: "API gateway, RabbitMQ ile ödeme,",
      tr2: "GPS simülasyonu ve Clean Architecture",
      en: "API gateway, payments over RabbitMQ,",
      en2: "GPS simulation and Clean Architecture",
    },
    keywords: ["API gateway", ".NET 8 microservices", "RabbitMQ event-driven", "haversine", "bearing", "Clean Architecture", "CQRS MediatR", "FluentValidation", "RBAC"],
    about: [".NET", "Microservices", "API gateway", "RabbitMQ", "Clean Architecture", "CQRS", "Geospatial calculation"],
  },
  {
    slug: "vefat-takip",
    name: "Vefat Takip Sistemi",
    title: {
      tr: "Vefat Takip Sistemi: GitHub Actions ile zamanlanmış kazıma, tekrarsız kayıt ve e-posta bildirimi",
      en: "Vefat Takip Sistemi: scheduled scraping on GitHub Actions, duplicate-free records and email alerts",
    },
    shortTitle: { tr: "Vefat Takip Sistemi vaka çalışması", en: "Death notice tracker case study" },
    description: {
      tr: "Eyyüp Melih Yalçınkaya'nın Python botunun interaktif anlatımı: GitHub Actions ile saatlik çalışma, BeautifulSoup ile liste ve detay sayfalarından kayıt çıkarma, Türkçe büyük/küçük harf sorunu, bileşik anahtarla tekrarı önleme ve e-posta bildirimi.",
      en: "An interactive walkthrough of Eyyüp Melih Yalçınkaya's Python bot: hourly runs on GitHub Actions, building records from list and detail pages with BeautifulSoup, Turkish casing pitfalls, composite-key de-duplication and email alerts.",
    },
    ogLines: {
      tr: "Saatlik kazıma, tekrarsız kayıt",
      tr2: "ve e-posta bildirimi",
      en: "Hourly scraping, duplicate-free records",
      en2: "and email alerts",
    },
    keywords: ["web scraping", "BeautifulSoup", "GitHub Actions cron", "Supabase", "idempotent job", "Turkish case folding", "Python bot"],
    about: ["Python", "Web scraping", "GitHub Actions", "Supabase", "Idempotence"],
  },
  {
    slug: "traffic-cvd",
    name: "Traffic CVD",
    title: {
      tr: "Traffic CVD: renk körlüğü için trafik ışığı tespiti, Machado simülasyonu ve daltonizasyon",
      en: "Traffic CVD: traffic light detection, Machado simulation and daltonization for colour blindness",
    },
    shortTitle: { tr: "Traffic CVD vaka çalışması", en: "Traffic CVD case study" },
    description: {
      tr: "Renk körü sürücüler için trafik ışıklarını ve levhaları YOLO ile bulup yeniden renklendiren ekip projesinin interaktif anlatımı: tarayıcıda çalışan Machado simülasyonu ve daltonizasyon, renk ve konumla lamba kararı, zamansal yumuşatma.",
      en: "An interactive walkthrough of a team project that finds traffic lights and signs with YOLO and recolours them for colour-blind drivers: Machado simulation and daltonization running in the browser, lamp decisions from colour and position, and temporal smoothing.",
    },
    ogLines: {
      tr: "YOLO, Machado simülasyonu",
      tr2: "ve daltonizasyon",
      en: "YOLO, Machado simulation",
      en2: "and daltonization",
    },
    keywords: ["color vision deficiency", "daltonization", "Machado simulation", "protanopia", "YOLO traffic light", "OpenCV HSV", "temporal smoothing"],
    about: ["Computer vision", "Colour vision deficiency", "YOLO", "OpenCV", "Image processing"],
  },
  {
    slug: "task-scheduler",
    name: "Automated Task Scheduler",
    title: {
      tr: "Automated Task Scheduler: görev paketleri, zincirler ve tekrarlayan görevler",
      en: "Automated Task Scheduler: task bundles, chains and recurring tasks",
    },
    shortTitle: { tr: "Görev zamanlayıcı vaka çalışması", en: "Task scheduler case study" },
    description: {
      tr: "Python görev zamanlayıcısında Eyyüp Melih Yalçınkaya'nın geliştirdiği parçaların interaktif anlatımı: sıralı, paralel ve koşullu görev paketleri, akıcı zincir kurucu, Chain of Responsibility ile tekrarlayan görevler ve sabit gecikme ile sabit oran farkı.",
      en: "An interactive walkthrough of the parts Eyyüp Melih Yalçınkaya built in a Python task scheduler: sequential, parallel and conditional task bundles, a fluent chain builder, recurring tasks through a chain of responsibility, and fixed-delay vs fixed-rate scheduling.",
    },
    ogLines: {
      tr: "Görev paketleri, zincirler",
      tr2: "ve tekrarlayan görevler",
      en: "Task bundles, chains",
      en2: "and recurring tasks",
    },
    keywords: ["task scheduler", "Python Flask", "Composite pattern", "Builder pattern", "Chain of Responsibility", "priority queue", "recurring tasks"],
    about: ["Python", "Design patterns", "Scheduling", "Flask"],
  },
];

export const caseStudyBySlug = (slug: string) => CASE_STUDIES.find((c) => c.slug === slug);
export const caseStudyPath = (slug: string) => `/projects/${slug}`;

export type SiteLocale = "tr" | "en";

/** "/" and "/projects/x" for Turkish, "/en" and "/en/projects/x" for English. Hash fragments are kept. */
export function localePath(locale: SiteLocale, path: string) {
  const [base, hash] = path.split("#");
  const clean = base === "" ? "/" : base;
  const out = locale === "en" ? (clean === "/" ? "/en" : `/en${clean}`) : clean;
  return hash !== undefined ? `${out}#${hash}` : out;
}

/** Strips a leading /en so a pathname can be mapped to the other language. */
export function basePath(pathname: string) {
  if (pathname === "/en") return "/";
  return pathname.startsWith("/en/") ? pathname.slice(3) : pathname;
}

/** hreflang map for a page, given its Turkish path. x-default is English: visitors whose language matches neither get the English page. */
export function languageAlternates(path: string) {
  return { tr: localePath("tr", path), en: localePath("en", path), "x-default": localePath("en", path) };
}
