"use client";

import { useI18n } from "@/lib/i18n";
import { SectionHead } from "../SectionHead";
import { CaseHero, TheoryDrawer, Theory } from "./CaseParts";
import { RequestPath } from "./RequestPath";
import { CachePlayground, WriteGates } from "./CachePlayground";
import { EmbeddingLayers } from "./EmbeddingLayers";
import { QueueSim, StreamReplay } from "./QueueSim";
import "./case.css";

type Stage = [string, [string, string][], string];

const COPY = {
  tr: {
    title: "Akdeniz CSE Chatbot",
    lede: "Akdeniz Üniversitesi için ekipçe geliştirilen, yönetmelikler üzerinden Türkçe soru cevaplayan bir RAG sistemi. Bu sayfa yalnızca benim çalıştığım kısımları anlatıyor:",
    focus: [
      ["#cache", "Semantic cache"],
      ["#queue", "İstek kuyruğu"],
      ["#stream", "Token akışı"],
      ["#vectors", "Vektör deposu"],
    ],

    s1: "Bir sorunun yolu",
    s1lead: "Senaryo seç ve turuncu noktayı takip et. Dolu halkalar benim yazdığım, kesikli olanlar ekibin diğer parçaları.",
    t1: {
      title: "RAG ve akış",
      items: [
        ["RAG", "Model cevabı ezberinden değil, soru geldiği anda aranıp bulunan belge parçalarına dayanarak yazar. Böylece cevap kaynak gösterebilir ve belgeler değişince model yeniden eğitilmez."],
        ["Neden ayrı bir AI servisi?", "İş kuralları ve veritabanı .NET'te, model çağrıları Python/FastAPI'de. İkisi HTTP ile konuşur; model tarafı yavaşladığında API'nin geri kalanı etkilenmez."],
        ["SSE", "Server-Sent Events: sunucu tek bir HTTP bağlantısı üzerinden tarayıcıya veriyi parça parça iter. Cevabın tamamını beklemeden ilk kelime ekrana gelir."],
      ],
    } as Theory,

    s2: "Semantic cache",
    s2lead:
      "Aynı soru farklı kelimelerle tekrar tekrar soruluyor. Anlamca yeterince yakın bir soru daha önce cevaplandıysa, model hiç çalıştırılmadan o cevap dönüyor. Bunun için önce sorunun bir vektöre dönüşmesi gerekiyor.",
    s2x: "Soru nasıl vektöre dönüşür?",
    s2a: "Ne zaman cache'ten dönülür?",
    s2b: "Ne zaman cache'e yazılır?",
    t2: {
      title: "Embedding, benzerlik ve indeks",
      items: [
        ["Transformer katmanı", "Her katmanda iki adım var: attention (her token diğer token'lara bakıp onlardan bilgi toplar) ve feed-forward (her token kendi temsilini işler). Katmanlar üst üste bindikçe temsil kelimeden anlama doğru soyutlaşır."],
        ["Causal attention", "Bu model soldan sağa okur: bir token yalnızca kendinden öncekileri görür. Bu yüzden cümle vektörü olarak son token'ın ([EOS]) son katmandaki hali alınır; bütün cümleyi gören tek token odur."],
        ["Kosinüs benzerliği", "İki vektör arasındaki açının kosinüsü: 1 aynı yön, 0 ilgisiz. Vektörler normalize edildiği için uzunluk değil yalnızca yön önemlidir. cos(θ) = a·b / (|a||b|)"],
        ["HNSW", "Hierarchical Navigable Small World. Vektörleri katmanlı bir graf olarak tutar: üst katmanlarda uzun atlamalarla yaklaşılır, alt katmanlarda yakın komşulara inilir. Her kaydı tek tek karşılaştırmadan en yakınları bulur. Cache'teki en yakın soru araması bunu kullanır."],
        ["Eşik seçimi", "Eşik yüksekse aynı sorunun farklı yazılışları kaçar ve model boşuna çalışır. Düşükse benzer ama farklı bir sorunun cevabı döner; bu, hiç cevap vermemekten daha kötüdür."],
      ],
    } as Theory,

    s3: "İstek kuyruğu",
    s3lead:
      "Sorular doğrudan modele gitmiyor; RabbitMQ kuyruğuna yazılıp bir worker havuzuna dağıtılıyor. Hatalar ikiye ayrılıyor: geçici olanlar (zaman aşımı, ağ, 5xx) retry kuyruğunda bir süre bekleyip sınırlı sayıda yeniden deneniyor; kalıcı olanlar (bozuk JSON, eksik alan) tekrar denenmeden dead letter kuyruğuna gidiyor.",
    s3try: "Butonlarla mesaj gönder ve yollarını izle.",
    t3: {
      title: "Mesaj kuyrukları",
      items: [
        ["Ack ve prefetch", "Worker mesajı işleyip ack gönderene kadar RabbitMQ mesajı silmez; worker çökerse mesaj başka bir worker'a gider. Prefetch, bir tüketiciye aynı anda kaç ack'lenmemiş mesaj verileceğini sınırlar; burada worker sayısına eşit."],
        ["Geri basınç", "Kuyruk sınırsız büyüseydi kullanıcılar dakikalarca bekleyip sonunda zaman aşımı alırdı. Kuyruğa bir uzunluk sınırı konup taşma davranışı \"reddet\" yapıldığında, kuyruk doluyken yeni yayın hemen reddedilir; API de hemen hata döner."],
        ["TTL ile gecikmeli retry", "RabbitMQ'da hazır bir \"biraz sonra tekrar dene\" yok. Retry kuyruğunun tüketicisi yok; mesajlar orada TTL dolana kadar bekler, sonra dead-letter ayarı onları ana kuyruğa geri yönlendirir."],
        ["Dead letter exchange", "İşlenemeyen mesaj silinmek yerine bir dead letter exchange'ine, oradan ayrı bir kuyruğa gider. Mesajın header'larında kaç kez denendiği ve neden düştüğü saklanır; sonradan incelenebilir."],
      ],
    } as Theory,

    s4: "Token akışı",
    s4lead:
      "Worker modelden gelen her token'ı Redis Stream'e yazıyor, FastAPI aynı stream'i okuyup SSE ile tarayıcıya iletiyor. İlk sürümde bunun için Redis Pub/Sub kullanılıyordu; aradaki fark geç bağlanan bir okuyucuda ortaya çıkıyor.",
    t4: {
      title: "Pub/Sub ve Stream",
      items: [
        ["Pub/Sub", "Ateşle ve unut: mesaj o an abone olan herkese iletilir, hiçbir yerde saklanmaz. Abone bir milisaniye geç bağlanırsa o mesaj kaybolur."],
        ["Redis Stream", "Sona ekleme yapılan, sıralı ve kalıcı bir log. Her girdinin bir ID'si var (zaman-sıra). Okuyucu istediği ID'den başlayabilir; en baştan okursa hiçbir girdiyi kaçırmaz."],
        ["Bellek", "Her cevap ayrı bir stream. Stream kısa bir TTL ve girdi sınırıyla yazılıyor; okunup biten stream'ler arka plandaki temizlik görevinde daha erken siliniyor."],
      ],
    } as Theory,

    s5: "Vektör deposu",
    s5lead: "Belge parçalarının vektörleri PostgreSQL içinde pgvector ile tutuluyordu. Bunları Qdrant'a taşıdım.",
    vs: [
      ["Başlangıç", [["PostgreSQL", "metin + pgvector"]], "Vektör araması ilişkisel veritabanıyla aynı kaynakları paylaşıyor."],
      ["Geçiş", [["PostgreSQL", "metin"], ["Qdrant", "vektörler"]], "Önce yalnızca vektörler taşındı; parça metinleri bir süre PostgreSQL'de kaldı."],
      ["Son hal", [["Qdrant", "vektör + metin + metadata"]], "pgvector tamamen kaldırıldı. Sorgudan çıkan yönetmelik adı ve madde tipi Qdrant'ta payload filtresi olarak kullanılıyor."],
    ] as Stage[],
    t5: {
      title: "Vektör veritabanı",
      items: [
        ["Neden ayrı bir vektör veritabanı?", "Qdrant yalnızca bu iş için tasarlanmış: HNSW indeksi, kuantizasyon ve filtreli arama birlikte çalışıyor. Ağır vektör sorguları PostgreSQL'in diğer işlerini yavaşlatmıyor."],
        ["Payload filtresi", "Her vektörün yanında JSON metadata (yönetmelik adı, madde tipi, sayfa) saklanır. Arama önce filtreye uyan noktalarla sınırlanır, sonra en yakınlar aranır; yanlış belgeden parça gelme ihtimali düşer."],
      ],
    } as Theory,
  },
  en: {
    title: "Akdeniz CSE Chatbot",
    lede: "A team-built RAG system for Akdeniz University that answers questions about regulations in Turkish. This page only covers the parts I worked on:",
    focus: [
      ["#cache", "Semantic cache"],
      ["#queue", "Request queue"],
      ["#stream", "Token streaming"],
      ["#vectors", "Vector store"],
    ],

    s1: "The path of a question",
    s1lead: "Pick a scenario and follow the orange dot. Solid rings are parts I wrote; dashed ones are the rest of the team's system.",
    t1: {
      title: "RAG and streaming",
      items: [
        ["RAG", "The model writes its answer from document chunks retrieved when the question arrives, not from memory. Answers can cite sources, and nothing is retrained when documents change."],
        ["Why a separate AI service?", "Business rules and the database live in .NET; model calls live in Python/FastAPI. They talk over HTTP, so a slow model doesn't slow down the rest of the API."],
        ["SSE", "Server-Sent Events: the server pushes data to the browser piece by piece over one HTTP connection. The first word shows up before the whole answer exists."],
      ],
    } as Theory,

    s2: "Semantic cache",
    s2lead:
      "The same question keeps coming in different words. If a question close enough in meaning has been answered before, that answer is returned without running the model. For that, the question first has to become a vector.",
    s2x: "How does a question become a vector?",
    s2a: "When is the cache used?",
    s2b: "When is an answer cached?",
    t2: {
      title: "Embeddings, similarity and indexing",
      items: [
        ["Transformer layer", "Each layer has two steps: attention (every token looks at other tokens and gathers information from them) and feed-forward (every token processes its own representation). Stacked layers move the representation from words towards meaning."],
        ["Causal attention", "This model reads left to right: a token only sees the ones before it. That's why the last token's ([EOS]) final state is used as the sentence vector; it is the only token that has seen the whole sentence."],
        ["Cosine similarity", "The cosine of the angle between two vectors: 1 is the same direction, 0 is unrelated. The vectors are normalised, so only direction matters. cos(θ) = a·b / (|a||b|)"],
        ["HNSW", "Hierarchical Navigable Small World. Vectors are kept in a layered graph: upper layers take long jumps, lower layers walk to close neighbours. It finds the nearest entries without comparing every one. The cache's nearest-question lookup uses it."],
        ["Choosing the threshold", "Too high, and rephrasings of the same question miss, so the model runs for nothing. Too low, and the answer to a similar but different question comes back, which is worse than no answer."],
      ],
    } as Theory,

    s3: "Request queue",
    s3lead:
      "Questions don't go straight to the model; they are published to a RabbitMQ queue and spread over a worker pool. Failures fall into two groups: transient ones (timeouts, network, 5xx) wait a while in a retry queue and are retried a limited number of times; permanent ones (malformed JSON, missing fields) go straight to the dead letter queue.",
    s3try: "Send messages with the buttons and watch where they go.",
    t3: {
      title: "Message queues",
      items: [
        ["Ack and prefetch", "RabbitMQ keeps a message until the worker acks it; if a worker dies, the message goes to another. Prefetch caps how many unacked messages one consumer holds at once; here it equals the worker count."],
        ["Backpressure", "An unbounded queue would leave users waiting for minutes and then timing out. With a length limit and the overflow behaviour set to \"reject\", a publish to a full queue is refused at once and the API errors right away."],
        ["Delayed retry with TTL", "RabbitMQ has no built-in \"retry later\". The retry queue has no consumer; messages sit there until their TTL runs out, then its dead-letter setting routes them back to the main queue."],
        ["Dead letter exchange", "A message that can't be processed goes to a dead letter exchange and on to a separate queue instead of being dropped. Its headers keep how often it was tried and why it failed, for later inspection."],
      ],
    } as Theory,

    s4: "Token streaming",
    s4lead:
      "The worker writes every token from the model to a Redis Stream, and FastAPI reads the same stream and forwards it over SSE. The first version used Redis Pub/Sub for this; the difference shows up with a reader that connects late.",
    t4: {
      title: "Pub/Sub and Streams",
      items: [
        ["Pub/Sub", "Fire and forget: a message goes to whoever is subscribed at that moment and is stored nowhere. A subscriber a millisecond late misses it."],
        ["Redis Stream", "An append-only, ordered, persistent log. Each entry has an ID (time-sequence). A reader can start at any ID; reading from the beginning, it misses nothing."],
        ["Memory", "Each answer is its own stream. It is written with a short TTL and an entry cap; streams that have been read are removed earlier by a background cleanup task."],
      ],
    } as Theory,

    s5: "Vector store",
    s5lead: "The document chunks' vectors were kept inside PostgreSQL with pgvector. I moved them to Qdrant.",
    vs: [
      ["Start", [["PostgreSQL", "text + pgvector"]], "Vector search shares resources with the relational database."],
      ["Migration", [["PostgreSQL", "text"], ["Qdrant", "vectors"]], "Only the vectors moved first; chunk text stayed in PostgreSQL for a while."],
      ["End state", [["Qdrant", "vector + text + metadata"]], "pgvector was removed completely. The regulation name and article type extracted from a query are used as payload filters in Qdrant."],
    ] as Stage[],
    t5: {
      title: "Vector databases",
      items: [
        ["Why a separate vector database?", "Qdrant is built for this one job: HNSW indexing, quantisation and filtered search work together. Heavy vector queries no longer slow down PostgreSQL's other work."],
        ["Payload filter", "Each vector carries JSON metadata (regulation name, article type, page). The search is first narrowed to points matching the filter, then the nearest are found, so chunks from the wrong document are less likely."],
      ],
    } as Theory,
  },
};

export function ChatbotCase() {
  const { locale } = useI18n();
  const c = COPY[locale];
  const drawer = (th: Theory) => <TheoryDrawer theory={th} />;

  return (
    <>
      <CaseHero title={c.title} lede={c.lede} focus={c.focus as [string, string][]} repo="https://github.com/hopeffy/akdeniz-cse-chatbot" />

      <section className="section case-section">
        <SectionHead title={c.s1} variant={2} />
        <p className="case-lead">{c.s1lead}</p>
        <RequestPath />
        {drawer(c.t1)}
      </section>

      <section className="section case-section" id="cache">
        <SectionHead title={c.s2} variant={3} />
        <p className="case-lead">{c.s2lead}</p>
        <h3 className="case-sub">{c.s2x}</h3>
        <EmbeddingLayers />
        <h3 className="case-sub">{c.s2a}</h3>
        <CachePlayground />
        <h3 className="case-sub">{c.s2b}</h3>
        <WriteGates />
        {drawer(c.t2)}
      </section>

      <section className="section case-section" id="queue">
        <SectionHead title={c.s3} variant={0} />
        <p className="case-lead">{c.s3lead}</p>
        <p className="case-note case-note--top">{c.s3try}</p>
        <QueueSim />
        {drawer(c.t3)}
      </section>

      <section className="section case-section" id="stream">
        <SectionHead title={c.s4} variant={1} />
        <p className="case-lead">{c.s4lead}</p>
        <StreamReplay />
        {drawer(c.t4)}
      </section>

      <section className="section case-section case-section--last" id="vectors">
        <SectionHead title={c.s5} variant={2} />
        <p className="case-lead">{c.s5lead}</p>
        <ol className="vs">
          {c.vs.map(([title, stores, body]) => (
            <li key={title}>
              <h3 className="case-sub vs__title">{title}</h3>
              <div className="vs__stores">
                {stores.map(([name, what]) => (
                  <div key={name} className={`vs__store ${name === "Qdrant" ? "vs__store--q" : ""}`}>
                    <strong>{name}</strong>
                    {what}
                  </div>
                ))}
              </div>
              <p>{body}</p>
            </li>
          ))}
        </ol>
        {drawer(c.t5)}
      </section>
    </>
  );
}
