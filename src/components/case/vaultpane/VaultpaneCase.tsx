"use client";

import { useI18n } from "@/lib/i18n";
import { SectionHead } from "../../SectionHead";
import { CaseHero, TheoryDrawer, Theory } from "../CaseParts";
import { DiscoverySim } from "./DiscoverySim";
import { SanitizerFlow, QueryMasker } from "./SanitizerFlow";
import { ScanVsKeys } from "./ScanVsKeys";
import { LiveMetrics } from "./LiveMetrics";
import "../case.css";
import "./vaultpane.css";

const COPY = {
  tr: {
    title: "Vaultpane",
    lede: "Docker'da çalışan PostgreSQL, MySQL, Redis ve RabbitMQ container'larını kendisi bulup içlerini tek panelde gösteren bir geliştirici aracı. Container'ın çalıştığını değil, içinde ne olduğunu gösteriyor. Baştan sona kendi projem; FastAPI ve React ile yazıldı.",
    focus: [
      ["#discovery", "Otomatik keşif"],
      ["#privacy", "Veri sızdırmayan AI analizi"],
      ["#scan", "Redis'te SCAN"],
      ["#live", "Canlı metrikler"],
    ] as [string, string][],

    s1: "Otomatik keşif",
    s1lead:
      "Bağlantı bilgilerini elle girmek yerine Vaultpane Docker'a çalışan container'ları sorar. Önce açıkça izin verilmiş (label'lı) container'lara bakar, sonra bilinen veritabanı portlarından tahmin eder.",
    t1: {
      title: "Docker ve keşif",
      items: [
        ["Docker socket", "Docker daemon'ı bir API sunar; CLI de aynı API'yi kullanır. Vaultpane bu API'ye bağlanıp çalışan container'ları, label'larını ve port eşlemelerini okur. Bu erişim makinede geniş yetki demek, bu yüzden araç yerelde çalışacak şekilde tasarlandı."],
        ["Label ile opt-in", "Label'lar container'a eklenen anahtar-değer etiketleridir. Bir container'a etiket koymak, \"bunu göster, tipi ve adı şu\" demenin açık yolu. Standart dışı portta çalışan ya da özel imajlı bir veritabanı da böylece bulunur."],
        ["İç port, dış port", "Container içindeki servis kendi standart portunda dinler (Redis için 6379), dışarıya başka bir porttan açılabilir (6380 gibi). Tipi anlamak için iç porta, bağlanmak için dış porta bakılır."],
      ],
    } as Theory,

    s2: "Veri sızdırmayan AI analizi",
    s2lead:
      "Panel, metrikleri bir dil modeline gönderip yorum isteyebiliyor. Ama veritabanındaki kullanıcı verisi asla dışarı çıkmamalı. Bu yüzden modele gitmeden önce her şey bir sanitizer'dan geçiyor: sayılar, oranlar ve desenler geçer; anahtar değerleri, satırlar ve mesaj gövdeleri geçmez.",
    s2b: "Sorgulardaki değerler de maskeleniyor",
    s2bLead:
      "Yavaş sorgular analize gönderilirken içlerindeki sabitler (e-posta, kimlik numarası) da veri sayılır. Tırnak içindeki her şey ve tek başına duran sayılar ? ile değiştiriliyor; sorgunun yapısı kalıyor, değerleri gidiyor.",
    t2: {
      title: "Veri minimizasyonu ve BYOK",
      items: [
        ["Veri minimizasyonu", "Bir işi yapmak için gereken en az veriyi göndermek. Bellek kullanımını yorumlamak için anahtarların içeriğine değil, sayısına ve desenine ihtiyaç var."],
        ["İzin listesi, yasak listesi değil", "Sanitizer neyin gitmeyeceğini değil, neyin gideceğini sayar. Yeni bir alan eklendiğinde varsayılan olarak dışarıda kalır; unutulan bir alan veri sızdırmaz."],
        ["BYOK", "Bring your own key: kullanıcı kendi API anahtarını girer, anahtar yalnızca o istek için sağlayıcıya iletilir ve saklanmaz. Anthropic, OpenAI, Gemini, NVIDIA ve OpenRouter destekleniyor."],
        ["Yerel model", "Ollama seçilirse model kullanıcının kendi makinesinde çalışır; metadata bile dışarı çıkmaz."],
        ["Sorgu parmak izi", "PostgreSQL'in pg_stat_statements eklentisi aynı yapıdaki sorguları tek satırda toplar ve çağrı sayısı ile ortalama süreyi tutar. En yavaş sorgular buradan okunuyor."],
      ],
    } as Theory,

    s3: "Redis'te SCAN",
    s3lead:
      "Anahtar tarayıcısı ve desen analizi tüm anahtarları gezmek zorunda. KEYS * tek komutta hepsini döner ama Redis komutları tek tek çalıştırdığı için o sırada başka hiçbir isteğe cevap veremez. Vaultpane bu yüzden yalnızca SCAN kullanıyor: küçük parçalar halinde, araya diğer istekleri alarak.",
    t3: {
      title: "Redis komut modeli",
      items: [
        ["Tek thread", "Redis komutları tek bir thread'de sırayla çalıştırır. Bu yüzden çok hızlıdır ama uzun süren tek bir komut herkesi bekletir."],
        ["KEYS", "Bütün anahtar uzayını tek seferde dolaşır: O(N). Milyonlarca anahtarda saniyeler sürebilir ve üretimde kullanılmaması önerilir."],
        ["SCAN ve cursor", "Her çağrı küçük bir parça döner ve bir cursor verir; bir sonraki çağrı oradan devam eder. Cursor 0'a döndüğünde tarama biter. Tarama boyunca var olan her anahtar en az bir kez döner, bazıları iki kez dönebilir."],
        ["Desen analizi", "Anahtarlar ilk ':' işaretine göre gruplanıyor (session:*, user:*). Hangi özelliğin belleği doldurduğu böyle görünüyor. Analiz bir örneklem üzerinde yapılıyor, bütün anahtar uzayı gezilmiyor."],
      ],
    } as Theory,

    s4: "Canlı metrikler",
    s4lead:
      "Bir panel açıkken tarayıcı sürekli istek atmıyor. Tek bir WebSocket bağlantısı açılıyor; sunucu metrikleri okuyup gönderiyor, 3 saniye bekleyip tekrarlıyor. Panel kapanınca döngü bitiyor ve veritabanı artık sorgulanmıyor.",
    t4: {
      title: "WebSocket ve polling",
      items: [
        ["Polling", "Tarayıcı her birkaç saniyede bir yeni HTTP isteği atar. Her istek kendi başlıklarını taşır ve veri değişmemiş olsa bile gider."],
        ["WebSocket", "Tek bir bağlantı açık kalır ve iki yönlü çalışır. Sunucu veriyi hazır olduğunda gönderir; bağlantı kapanınca sunucu bunu hemen bilir."],
        ["Hata durumunda bekleme", "Okuma başarısız olursa sunucu hata mesajı gönderir ve normalden daha uzun bekler. Çökmüş bir servise saniyede bir bağlanmaya çalışmak onu toparlanmaktan alıkoyar."],
      ],
    } as Theory,
  },
  en: {
    title: "Vaultpane",
    lede: "A developer tool that finds the PostgreSQL, MySQL, Redis and RabbitMQ containers running in Docker by itself and shows what's inside them in one panel. It shows what a container holds, not just that it's running. My own project from start to finish, written with FastAPI and React.",
    focus: [
      ["#discovery", "Auto-discovery"],
      ["#privacy", "AI analysis without raw data"],
      ["#scan", "SCAN in Redis"],
      ["#live", "Live metrics"],
    ] as [string, string][],

    s1: "Auto-discovery",
    s1lead:
      "Instead of typing in connection details, Vaultpane asks Docker for the running containers. It first takes containers that opted in with a label, then guesses from well-known database ports.",
    t1: {
      title: "Docker and discovery",
      items: [
        ["Docker socket", "The Docker daemon exposes an API; the CLI uses the same one. Vaultpane connects to it and reads running containers, their labels and port mappings. That access means broad rights on the machine, which is why the tool is meant to run locally."],
        ["Opt-in with labels", "Labels are key-value tags on a container. Labelling a container is the explicit way to say \"show this, here are its type and name\". A database on a non-standard port or a custom image is found this way."],
        ["Internal vs host port", "The service inside a container listens on its standard port (6379 for Redis) and may be published on another (like 6380). The internal port tells the type; the host port is what you connect to."],
      ],
    } as Theory,

    s2: "AI analysis without raw data",
    s2lead:
      "The panel can send metrics to a language model and ask for a read on them. But user data in the database must never leave. So before anything reaches the model it goes through a sanitizer: counts, rates and patterns pass; key values, rows and message bodies don't.",
    s2b: "Values inside queries are masked too",
    s2bLead:
      "When slow queries are sent for analysis, the constants inside them (an email, an ID) count as data as well. Anything in quotes and any standalone number becomes ?, so the query keeps its shape and loses its values.",
    t2: {
      title: "Data minimisation and BYOK",
      items: [
        ["Data minimisation", "Send the least data the job needs. To comment on memory use you need the number and pattern of keys, not their contents."],
        ["Allow-list, not deny-list", "The sanitizer lists what may go out, not what may not. A new field stays out by default, so a forgotten field can't leak."],
        ["BYOK", "Bring your own key: the user enters their own API key, which is passed to the provider for that request only and never stored. Anthropic, OpenAI, Gemini, NVIDIA and OpenRouter are supported."],
        ["Local model", "With Ollama the model runs on the user's own machine, so not even the metadata leaves."],
        ["Query fingerprints", "PostgreSQL's pg_stat_statements extension groups queries with the same shape into one row with call counts and average time. The slowest queries are read from there."],
      ],
    } as Theory,

    s3: "SCAN in Redis",
    s3lead:
      "The key browser and pattern analysis have to walk every key. KEYS * returns them all in one command, but Redis runs commands one at a time, so it can't answer anything else meanwhile. That's why Vaultpane only uses SCAN: small pieces, with other requests served in between.",
    t3: {
      title: "Redis' command model",
      items: [
        ["Single thread", "Redis runs commands one after another on one thread. That's why it's fast, and why one long command makes everyone wait."],
        ["KEYS", "Walks the whole keyspace in one go: O(N). With millions of keys it can take seconds, and it's advised against in production."],
        ["SCAN and the cursor", "Each call returns a small batch and a cursor; the next call continues from there. The scan ends when the cursor comes back as 0. Every key present for the whole scan is returned at least once; some may come back twice."],
        ["Pattern analysis", "Keys are grouped by the part before the first ':' (session:*, user:*), which shows which feature is filling memory. It runs on a sample rather than the whole keyspace."],
      ],
    } as Theory,

    s4: "Live metrics",
    s4lead:
      "While a panel is open, the browser doesn't keep sending requests. One WebSocket connection opens; the server reads the metrics, pushes them, waits 3 seconds and repeats. When the panel closes the loop ends and the database is no longer queried.",
    t4: {
      title: "WebSocket and polling",
      items: [
        ["Polling", "The browser sends a new HTTP request every few seconds. Each one carries its own headers and goes out even when nothing changed."],
        ["WebSocket", "One connection stays open and works both ways. The server sends data when it's ready, and knows right away when the connection closes."],
        ["Backing off on errors", "If a read fails, the server sends an error and waits longer than usual. Hammering a service that's down every second keeps it from recovering."],
      ],
    } as Theory,
  },
};

export function VaultpaneCase() {
  const { locale } = useI18n();
  const c = COPY[locale];

  return (
    <>
      <CaseHero title={c.title} lede={c.lede} focus={c.focus} repo="https://github.com/eyyupmelihyalcinkaya/docker-db-viewer" />

      <section className="section case-section" id="discovery">
        <SectionHead title={c.s1} variant={2} />
        <p className="case-lead">{c.s1lead}</p>
        <DiscoverySim />
        <TheoryDrawer theory={c.t1} />
      </section>

      <section className="section case-section" id="privacy">
        <SectionHead title={c.s2} variant={3} />
        <p className="case-lead">{c.s2lead}</p>
        <SanitizerFlow />
        <h3 className="case-sub">{c.s2b}</h3>
        <p className="case-note case-note--top">{c.s2bLead}</p>
        <QueryMasker />
        <TheoryDrawer theory={c.t2} />
      </section>

      <section className="section case-section" id="scan">
        <SectionHead title={c.s3} variant={0} />
        <p className="case-lead">{c.s3lead}</p>
        <ScanVsKeys />
        <TheoryDrawer theory={c.t3} />
      </section>

      <section className="section case-section case-section--last" id="live">
        <SectionHead title={c.s4} variant={1} />
        <p className="case-lead">{c.s4lead}</p>
        <LiveMetrics />
        <TheoryDrawer theory={c.t4} />
      </section>
    </>
  );
}
