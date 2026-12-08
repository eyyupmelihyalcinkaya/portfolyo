export interface Project {
  id: string;
  name: string;
  description: { tr: string; en: string };
  features: { tr: string[]; en: string[] };
  technologies: string[];
  category: "individual" | "team";
  role: { tr: string; en: string };
  /** Public repository; left out when the code is private. */
  githubUrl?: string;
  /** The running system, for projects whose code is not public. */
  liveUrl?: string;
  repoOwner: string;
  /** Path of an in-site page that explains how the project works. */
  caseStudy?: string;
}

export const projects: Project[] = [
  {
    id: "docker-db-viewer",
    name: "Vaultpane",
    description: {
      tr: "Docker'daki PostgreSQL, MySQL, Redis ve RabbitMQ container'larını kendisi bulup içlerini tek panelde gösteriyor. Chatbot projesinde semantik cache eşiğini ayarlarken Redis'e günde onlarca kez docker exec ile bakıyordum; Portainer container'ların çalıştığını gösteriyordu ama içlerinde ne olduğunu göstermiyordu.",
      en: "Finds PostgreSQL, MySQL, Redis and RabbitMQ containers on Docker by itself and shows what's inside them in one panel. While tuning the semantic cache threshold on the chatbot project I was running docker exec against Redis dozens of times a day; Portainer told me the containers were up, not what was in them.",
    },
    features: {
      tr: [
        "Redis: SCAN ile anahtar gezgini, TTL, hit/miss oranı",
        "PostgreSQL: yavaş sorgular, kullanılmayan indeksler, tablo boyutları",
        "RabbitMQ: kuyruk derinliği ve dead letter mesajları",
        "Metrikler WebSocket ile 3 saniyede bir yenileniyor",
      ],
      en: [
        "Redis: SCAN-based key browser, TTL, hit/miss rate",
        "PostgreSQL: slow queries, unused indexes, table sizes",
        "RabbitMQ: queue depth and dead-lettered messages",
        "Metrics refresh every 3 seconds over WebSocket",
      ],
    },
    technologies: ["Python", "FastAPI", "React", "TypeScript", "Docker"],
    category: "individual",
    role: { tr: "Kendi projem", en: "My project" },
    githubUrl: "https://github.com/eyyupmelihyalcinkaya/docker-db-viewer",
    repoOwner: "eyyupmelihyalcinkaya",
    caseStudy: "/projects/vaultpane",
  },
  {
    id: "public-transportation-management",
    name: "Public Transportation Management",
    description: {
      tr: "Rota, durak ve seferler için .NET 8 Web API. Listeleme uçları herkese açık; rota, durak ya da sefer eklemek için JWT ile giriş gerekiyor.",
      en: "A .NET 8 Web API for routes, stops and trips. The read endpoints are public; adding a route, stop or trip requires a JWT login.",
    },
    features: {
      tr: [
        "Enlem ve boylama göre yakındaki durakları bulma",
        "Seferleri rotaya ve gün tipine göre süzme",
        "PostgreSQL şeması EF Core migration'larıyla kuruluyor",
      ],
      en: [
        "Nearby stops by latitude and longitude",
        "Trips filtered by route and day type",
        "PostgreSQL schema built from EF Core migrations",
      ],
    },
    technologies: ["C#", ".NET 8", "PostgreSQL", "Entity Framework", "JWT"],
    category: "individual",
    role: { tr: "Kendi projem", en: "My project" },
    githubUrl: "https://github.com/eyyupmelihyalcinkaya/Public-Transportation-Management",
    repoOwner: "eyyupmelihyalcinkaya",
    caseStudy: "/projects/public-transportation",
  },
  {
    id: "death-tracking-bot",
    name: "Vefat Takip Sistemi",
    description: {
      tr: "Erzincan Belediyesi'nin sitesindeki vefat ilanlarını çekiyor, daha önce görmediklerini Supabase'e yazıyor ve e-postayla haber veriyor.",
      en: "Pulls the death notices published on the Erzincan Municipality website, stores the ones it hasn't seen before in Supabase, and sends an email about them.",
    },
    features: {
      tr: ["İlan metninden eşraf bilgisini ayıklıyor", "Birden fazla alıcıya gönderebiliyor"],
      en: ["Extracts the notables listed in each notice", "Can send to several recipients"],
    },
    technologies: ["Python", "BeautifulSoup", "Supabase", "SMTP"],
    category: "individual",
    role: { tr: "Kendi projem", en: "My project" },
    githubUrl: "https://github.com/eyyupmelihyalcinkaya/belediye-duyuru-takip",
    repoOwner: "eyyupmelihyalcinkaya",
    caseStudy: "/projects/vefat-takip",
  },
  {
    id: "akdeniz-cse-chatbot",
    name: "Akdeniz CSE Chatbot",
    description: {
      tr: "Akdeniz Üniversitesi Bilgisayar Mühendisliği için yapılan, yönetmelik ve akademik belgeler üzerinden Türkçe soru cevaplayan bir RAG sistemi. 60.000'den fazla öğrencinin kullanımına açık.",
      en: "A RAG system built for Akdeniz University Computer Engineering that answers questions in Turkish from regulations and academic documents. It is open to more than 60,000 students.",
    },
    features: {
      tr: [
        "İş kuralları .NET'te, model çağrıları ayrı bir FastAPI servisinde",
        "Sorular RabbitMQ kuyruğundan geçiyor, yanıt Redis Stream üzerinden token token akıyor",
        "Belge parçaları Qdrant'ta aranıyor, modeller vLLM ile sunuluyor",
      ],
      en: [
        "Business rules live in .NET, model calls in a separate FastAPI service",
        "Questions go through a RabbitMQ queue; answers stream token by token over Redis Streams",
        "Document chunks are searched in Qdrant; models are served with vLLM",
      ],
    },
    technologies: ["C#", ".NET", "FastAPI", "RabbitMQ", "Redis", "Qdrant", "PostgreSQL"],
    category: "team",
    role: { tr: "Ekip projesi", en: "Team project" },
    liveUrl: "https://chat.akdeniz.edu.tr",
    repoOwner: "hopeffy",
    caseStudy: "/projects/akdeniz-cse-chatbot",
  },
  {
    id: "traffic-cvd",
    name: "Traffic CVD",
    description: {
      tr: "Videodaki trafik ışıklarını ve levhaları YOLO ile buluyor, bu bölgelerde renk körlüğünü Machado modeliyle simüle ediyor ve renkleri Shen daltonizasyonuyla düzeltiyor.",
      en: "Finds traffic lights and signs in video with YOLO, simulates colour vision deficiency inside those regions with the Machado model, and corrects the colours with Shen daltonization.",
    },
    features: {
      tr: [
        "Protanopi, döteranopi ve tritanopi modları paralel çalışabiliyor",
        "Tespitlerdeki titremeyi azaltmak için zamansal yumuşatma",
        "Tüm ayarlar tek bir YAML dosyasında",
      ],
      en: [
        "Protanopia, deuteranopia and tritanopia modes can run in parallel",
        "Temporal smoothing to cut detection flicker",
        "All settings in one YAML file",
      ],
    },
    technologies: ["Python", "YOLO", "OpenCV", "Ultralytics"],
    category: "team",
    role: { tr: "Ekip projesi", en: "Team project" },
    githubUrl: "https://github.com/Nedreksa/traffic-cvd",
    repoOwner: "Nedreksa",
    caseStudy: "/projects/traffic-cvd",
  },
  {
    id: "automated-task-scheduler",
    name: "Automated Task Scheduler",
    description: {
      tr: "E-posta, dosya temizleme, alarm, not ve dosya kopyalama görevlerini zamanlayan Python uygulaması. Görevler Flask arayüzünden ekleniyor.",
      en: "A Python app that schedules email, file cleanup, alarm, note and file copy tasks. Tasks are added from a Flask web interface.",
    },
    features: {
      tr: [
        "Görev zincirleri sıralı, paralel ya da koşullu çalışıyor",
        "Bir görev başka bir görevin bitmesini bekleyebiliyor",
        "Singleton, Command, Chain of Responsibility ve Observer örüntüleriyle yazıldı",
      ],
      en: [
        "Task chains run sequentially, in parallel or conditionally",
        "A task can wait for another task to finish",
        "Built with the Singleton, Command, Chain of Responsibility and Observer patterns",
      ],
    },
    technologies: ["Python", "Flask"],
    category: "team",
    role: { tr: "Ekip projesi", en: "Team project" },
    githubUrl: "https://github.com/abdullahsvnc/AutomatedTaskSchedular",
    repoOwner: "abdullahsvnc",
    caseStudy: "/projects/task-scheduler",
  },
];
