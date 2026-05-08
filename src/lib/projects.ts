export interface Project {
  id: string;
  name: string;
  description: { tr: string; en: string };
  features: { tr: string[]; en: string[] };
  technologies: string[];
  category: "individual" | "team";
  role: { tr: string; en: string };
  githubUrl: string;
  repoOwner: string;
}

export const projects: Project[] = [
  {
    id: "docker-db-viewer",
    name: "Docker DB Viewer",
    description: {
      tr: "Docker container'larındaki Redis ve PostgreSQL gibi veritabanlarını tablo formatında görüntülemeyi sağlayan bir araç.",
      en: "A tool for displaying Docker containers like Redis & PostgreSQL in a table format.",
    },
    features: {
      tr: [
        "Docker container'larını otomatik tespit etme",
        "Redis ve PostgreSQL veritabanlarını tablo formatında görüntüleme",
        "CLI ve Python arayüzü desteği",
      ],
      en: [
        "Automatic Docker container detection",
        "Display Redis & PostgreSQL databases in table format",
        "CLI and Python interface support",
      ],
    },
    technologies: ["TypeScript", "Python", "Docker", "Batchfile"],
    category: "individual",
    role: { tr: "Sahip", en: "Owner" },
    githubUrl: "https://github.com/eyyupmelihyalcinkaya/docker-db-viewer",
    repoOwner: "eyyupmelihyalcinkaya",
  },
  {
    id: "public-transportation-management",
    name: "Public Transportation Management",
    description: {
      tr: "Toplu taşıma rotalarını, duraklarını ve seferlerini JWT kimlik doğrulaması ile yöneten .NET 8 Web API.",
      en: "A .NET 8 Web API for managing public transportation routes, stops, and trips with JWT authentication.",
    },
    features: {
      tr: [
        "JWT ile kimlik doğrulama ve yetkilendirme",
        "Yakındaki durakları konum bazlı sorgulama",
        "Rota, durak ve sefer CRUD işlemleri",
        "Swagger ile API dokümantasyonu",
      ],
      en: [
        "JWT authentication and authorization",
        "Location-based nearby stops query",
        "Route, stop and trip CRUD operations",
        "Swagger API documentation",
      ],
    },
    technologies: ["C#", ".NET 8", "PostgreSQL", "Entity Framework", "JWT"],
    category: "individual",
    role: { tr: "Sahip", en: "Owner" },
    githubUrl:
      "https://github.com/eyyupmelihyalcinkaya/Public-Transportation-Management",
    repoOwner: "eyyupmelihyalcinkaya",
  },
  {
    id: "death-tracking-bot",
    name: "Vefat Takip Sistemi",
    description: {
      tr: "Erzincan Belediyesi resmi web sitesinde yayınlanan vefat ilanlarını otomatik takip eden ve yeni kayıtları e-posta ile bildiren Python uygulaması.",
      en: "A Python application that automatically tracks death announcements from Erzincan Municipality website and notifies new records via email.",
    },
    features: {
      tr: [
        "Web scraping ile otomatik veri çekme",
        "Supabase veritabanında mükerrer kayıt engelleme",
        "E-posta bildirim sistemi",
        "Eşraf bilgilerini otomatik ayıklama",
      ],
      en: [
        "Automatic data extraction via web scraping",
        "Duplicate record prevention in Supabase database",
        "Email notification system",
        "Automatic extraction of notable information",
      ],
    },
    technologies: ["Python", "BeautifulSoup", "Supabase", "SMTP"],
    category: "individual",
    role: { tr: "Sahip", en: "Owner" },
    githubUrl: "https://github.com/eyyupmelihyalcinkaya/death-tracking-bot",
    repoOwner: "eyyupmelihyalcinkaya",
  },
  {
    id: "akdeniz-cse-chatbot",
    name: "Akdeniz CSE Chatbot",
    description: {
      tr: "Akdeniz Üniversitesi Bilgisayar Mühendisliği için geliştirilen sohbet botu. Öğrencilere akademik ve idari sorularında yardımcı oluyor.",
      en: "A chatbot developed for Akdeniz University Computer Engineering department. Helps students with academic and administrative questions.",
    },
    features: {
      tr: [
        "Doğal dil işleme ile soru-cevap sistemi",
        "C# backend ve TypeScript frontend",
        "Docker container desteği",
        "PostgreSQL veritabanı entegrasyonu",
      ],
      en: [
        "Q&A system with natural language processing",
        "C# backend and TypeScript frontend",
        "Docker container support",
        "PostgreSQL database integration",
      ],
    },
    technologies: ["C#", "TypeScript", "Python", "Docker", "PostgreSQL"],
    category: "team",
    role: { tr: "Katkı Sağlayan", en: "Contributor" },
    githubUrl: "https://github.com/hopeffy/akdeniz-cse-chatbot",
    repoOwner: "hopeffy",
  },
  {
    id: "traffic-cvd",
    name: "Traffic CVD",
    description: {
      tr: "YOLO tabanlı trafik ışığı ve işareti tespitiyle renk körlüğü simülasyonu ve daltonizasyon uygulaması. Erişilebilirlik odaklı bir video işleme hattı.",
      en: "YOLO-based traffic light and sign detection with color vision deficiency simulation and daltonization. An accessibility-focused video processing pipeline.",
    },
    features: {
      tr: [
        "YOLO ile trafik ışığı ve işareti tespiti",
        "Machado renk körlüğü simülasyonu",
        "Shen daltonizasyon algoritması",
        "Paralel CVD modu çalıştırma",
      ],
      en: [
        "YOLO traffic light and sign detection",
        "Machado color vision deficiency simulation",
        "Shen daltonization algorithm",
        "Parallel CVD mode execution",
      ],
    },
    technologies: ["Python", "YOLO", "OpenCV", "Ultralytics"],
    category: "team",
    role: { tr: "Katkı Sağlayan", en: "Contributor" },
    githubUrl: "https://github.com/Nedreksa/traffic-cvd",
    repoOwner: "Nedreksa",
  },
  {
    id: "automated-task-scheduler",
    name: "Automated Task Scheduler",
    description: {
      tr: "Gelişmiş tasarım örüntüleri, görev paketleme, bağımlılık yönetimi ve Flask web arayüzüne sahip Python tabanlı görev zamanlayıcı sistemi.",
      en: "A Python-based task scheduling system with advanced design patterns, task bundling, dependency management, and a Flask web interface.",
    },
    features: {
      tr: [
        "Singleton ve Command tasarım örüntüleri",
        "Priority queue ile zaman tabanlı planlama",
        "Görev bağımlılık yönetimi",
        "Flask web arayüzü ile görev yönetimi",
      ],
      en: [
        "Singleton and Command design patterns",
        "Priority queue time-based scheduling",
        "Task dependency management",
        "Flask web interface for task management",
      ],
    },
    technologies: ["Python", "Flask", "Design Patterns"],
    category: "team",
    role: { tr: "Katkı Sağlayan", en: "Contributor" },
    githubUrl:
      "https://github.com/abdullahsvnc/AutomatedTaskSchedular",
    repoOwner: "abdullahsvnc",
  },
];