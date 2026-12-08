"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

type L = { tr: string; en: string };
type NodeId = "web" | "api" | "embed" | "cache" | "qdrant" | "rerank" | "mq" | "worker" | "llm" | "stream" | "out";
type Pt = [number, number];
type Owner = "me" | "team";

const NODES: Record<NodeId, { owner: Owner; name: L; sub: string; d: Pt; m: Pt }> = {
  web: { owner: "me", name: { tr: "Soru", en: "Question" }, sub: "Next.js", d: [110, 80], m: [90, 60] },
  api: { owner: "me", name: { tr: ".NET API", en: ".NET API" }, sub: "C#", d: [360, 80], m: [310, 60] },
  embed: { owner: "team", name: { tr: "Embedding", en: "Embedding" }, sub: "FastAPI", d: [610, 80], m: [310, 180] },
  cache: { owner: "me", name: { tr: "Semantic cache", en: "Semantic cache" }, sub: "Redis HNSW", d: [880, 80], m: [90, 180] },
  qdrant: { owner: "me", name: { tr: "Qdrant", en: "Qdrant" }, sub: "vektör DB", d: [880, 270], m: [90, 300] },
  rerank: { owner: "team", name: { tr: "Reranker", en: "Reranker" }, sub: "cross-encoder", d: [610, 270], m: [310, 300] },
  mq: { owner: "me", name: { tr: "RabbitMQ", en: "RabbitMQ" }, sub: "AMQP", d: [360, 270], m: [310, 420] },
  worker: { owner: "me", name: { tr: "Worker", en: "Worker" }, sub: "Python", d: [110, 270], m: [90, 420] },
  llm: { owner: "team", name: { tr: "vLLM", en: "vLLM" }, sub: "LLM", d: [110, 460], m: [90, 540] },
  stream: { owner: "me", name: { tr: "Redis Stream", en: "Redis Stream" }, sub: "Redis", d: [495, 460], m: [310, 540] },
  out: { owner: "me", name: { tr: "Yanıt", en: "Answer" }, sub: "SSE", d: [880, 460], m: [310, 660] },
};

type Step = { node: NodeId; via?: { d?: Pt[]; m?: Pt[] }; title: L; body: L; code?: string };
type ScenarioId = "hit" | "rag" | "follow";

const s = (tr: string, en: string): L => ({ tr, en });

const ASK: Step = {
  node: "web",
  title: s("Soru gönderilir", "The question is sent"),
  body: s(
    "Tarayıcı soruyu .NET API'ye yollar ve yanıtı akış (SSE) olarak dinlemeye başlar.",
    "The browser posts the question to the .NET API and starts listening for the answer as a stream (SSE).",
  ),
};
const SAVE: Step = {
  node: "api",
  title: s("Mesaj kaydedilir", "The message is saved"),
  body: s(
    "API mesajı veritabanına yazar ve bu sohbette daha önce soru sorulup sorulmadığına bakar. Sorulmamış: bu ilk soru.",
    "The API writes the message to the database and checks whether this chat already has a question. It doesn't: this is the first one.",
  ),
};
const EMBED: Step = {
  node: "embed",
  title: s("Soru vektöre çevrilir", "The question becomes a vector"),
  body: s(
    "AI servisi soruyu binlerce boyutlu bir embedding'e çevirir. Anlamca yakın sorular bu uzayda birbirine yakın düşer.",
    "The AI service turns the question into a high-dimensional embedding. Questions with similar meaning land close together in that space.",
  ),
  code: "text  →  float[]",
};
const MISS: Step = {
  node: "cache",
  title: s("Cache'te benzeri yok", "Nothing similar in the cache"),
  body: s(
    "Redis'teki HNSW indeksinde en yakın kayıtlar aranır. En iyi skor eşiğin altında kaldı, yani bu soru daha önce sorulmamış.",
    "The HNSW index in Redis returns the nearest entries. The best score is under the threshold, so this question hasn't been asked before.",
  ),
  code: "similarity < threshold  →  MISS",
};
const RERANK: Step = {
  node: "rerank",
  title: s("Adaylar yeniden sıralanır", "Candidates are re-ranked"),
  body: s(
    "Bir cross-encoder adayları soruyla yan yana okuyup tekrar puanlar, en iyileri kalır. Cache'e yazma kararı da bu skoru kullanıyor.",
    "A cross-encoder reads each candidate next to the question and scores it again; the best ones are kept. The cache-write rule uses this score too.",
  ),
};
const QUEUE: Step = {
  node: "mq",
  title: s("İstek kuyruğa girer", "The request is queued"),
  body: s(
    "AI servisi isteğe bir kimlik verir, mesajı RabbitMQ'ya yazar ve hemen döner. Model meşgul olsa bile API cevap vermeye devam eder.",
    "The AI service gives the request an ID, publishes it to RabbitMQ and returns right away. The API keeps answering even while the model is busy.",
  ),
};
const WORKER: Step = {
  node: "worker",
  title: s("Bir worker mesajı alır", "A worker picks it up"),
  body: s(
    "Havuzdaki worker'lardan biri mesajı alır. Bir şey ters giderse hata geçici mi kalıcı mı diye ayrılır; aşağıdaki kuyruk diyagramında deneyebilirsin.",
    "One of the pool's workers takes the message. If something fails, the error is classed as transient or permanent; try it in the queue diagram below.",
  ),
  code: "retry  ·  dead letter",
};
const LLM: Step = {
  node: "llm",
  title: s("Model yanıtı üretir", "The model writes the answer"),
  body: s(
    "Worker belge parçalarını ve sohbet geçmişini vLLM'deki modele gönderir. Yanıt token token gelir.",
    "The worker sends the document chunks and chat history to the model on vLLM. The answer comes back token by token.",
  ),
};
const STREAM: Step = {
  node: "stream",
  title: s("Token'lar Redis Stream'e yazılır", "Tokens are written to a Redis Stream"),
  body: s(
    "Her token bu cevaba ait bir Redis Stream'e eklenir. Stream kısa süre sonra kendiliğinden silinir; okunup bittiyse daha erken temizlenir.",
    "Each token is appended to a Redis Stream that belongs to this answer. The stream expires shortly after, or is removed earlier once it has been read.",
  ),
};

const SCENARIOS: Record<ScenarioId, { label: L; question: L; answer: L; fromCache: boolean; steps: Step[] }> = {
  hit: {
    label: s("Daha önce sorulmuş soru", "A question asked before"),
    question: s("Staja nasıl başvururum?", "How do I apply for an internship?"),
    answer: s(
      "Örnek yanıt: başvuru adımları staj yönergesindeki ilgili maddeye göre sıralanır ve kaynak madde yanıtın altında gösterilir.",
      "Sample answer: the application steps are listed from the relevant article of the internship directive, and that article is shown under the answer.",
    ),
    fromCache: true,
    steps: [
      ASK,
      SAVE,
      EMBED,
      {
        node: "cache",
        title: s("Cache'te benzeri var", "A match in the cache"),
        body: s(
          "Redis'teki HNSW indeksinde en yakın kayıtlar kosinüs benzerliğiyle aranır. \"Staj başvurusu nasıl yapılır?\" sorusu eşiği geçti; onun cevabı hazırda bekliyor.",
          "The HNSW index in Redis returns the nearest entries by cosine similarity. \"How does the internship application work?\" clears the threshold, and its answer is ready.",
        ),
        code: "similarity ≥ threshold  →  HIT",
      },
      {
        node: "out",
        via: { d: [[965, 270]] },
        title: s("Yanıt cache'ten akar", "The answer streams from the cache"),
        body: s(
          "Modele hiç gidilmez. Cevap kelime kelime, aralarına 20–30 ms rastgele gecikme konarak gönderilir; kullanıcı yine yazılıyormuş gibi görür. Kaydın kullanım sayacı bir artar.",
          "The model is never called. The answer is sent word by word with a random 20–30 ms gap, so it still reads as if it were being typed. The entry's use counter goes up by one.",
        ),
      },
    ],
  },
  rag: {
    label: s("Yeni soru", "A new question"),
    question: s("Staj defteri ne zaman teslim edilir?", "When is the internship logbook due?"),
    answer: s(
      "Örnek yanıt: teslim süresi yönergedeki ilgili maddeden alınır; yanıtın altında belge adı, madde ve sayfa numarası gösterilir.",
      "Sample answer: the deadline is taken from the relevant article; the document name, article and page number are shown under the answer.",
    ),
    fromCache: false,
    steps: [
      ASK,
      SAVE,
      EMBED,
      MISS,
      {
        node: "qdrant",
        title: s("Belgelerde geniş arama", "A wide search over the documents"),
        body: s(
          "Qdrant'ta soruya en yakın belge parçaları aday olarak çekilir. Sorgudan çıkan yönetmelik adı ve madde tipi aramaya filtre olarak eklenir.",
          "Qdrant returns the document chunks nearest to the question as candidates. The regulation name and article type extracted from the query are added as search filters.",
        ),
      },
      RERANK,
      QUEUE,
      WORKER,
      LLM,
      STREAM,
      {
        node: "out",
        title: s("Yanıt ekrana akar", "The answer streams to the screen"),
        body: s(
          "AI servisi stream'i okuyup SSE olarak iletir. Cevap bitince dört kontrolden geçerse semantic cache'e yazılır; bir sonraki benzer soru modele hiç gitmez.",
          "The AI service reads the stream and forwards it as SSE. When the answer is done it goes into the semantic cache if it passes four checks, so the next similar question never reaches the model.",
        ),
      },
    ],
  },
  follow: {
    label: s("Takip sorusu", "A follow-up"),
    question: s("Peki geç teslim edersem?", "And if I hand it in late?"),
    answer: s(
      "Örnek yanıt: önceki soru bağlamında, geç teslimle ilgili madde özetlenir.",
      "Sample answer: using the previous question as context, the article on late submission is summarised.",
    ),
    fromCache: false,
    steps: [
      ASK,
      {
        node: "api",
        title: s("Önceki soru bulunur", "The previous question is found"),
        body: s(
          "Bu sohbette daha önce bir soru var. Embedding önceki soruyla birlikte hazırlanacak, çünkü \"peki geç teslim edersem?\" tek başına bir şey anlatmıyor.",
          "This chat already has a question. The embedding is built together with it, because \"and if I hand it in late?\" means nothing on its own.",
        ),
      },
      { ...EMBED, code: "prepare(query, previous_query)" },
      {
        node: "qdrant",
        title: s("Cache atlanır", "The cache is skipped"),
        body: s(
          "Takip sorusunun embedding'i önceki bağlamı taşıyor. Cache'e bakılsaydı başka bir sorunun cevabı dönebilir, ya da bu cevap yanlış soru altında saklanabilirdi. Bu yüzden cache yalnızca sohbetin ilk sorusunda kullanılıyor.",
          "A follow-up's embedding carries the earlier context. Looking it up could return another question's answer, or store this answer under the wrong question. So the cache is only used on a chat's first question.",
        ),
      },
      RERANK,
      QUEUE,
      WORKER,
      LLM,
      STREAM,
      {
        node: "out",
        title: s("Yanıt ekrana akar", "The answer streams to the screen"),
        body: s("Takip sorularının cevapları da cache'e yazılmaz.", "Follow-up answers are not written to the cache either."),
      },
    ],
  },
};

const ORDER: ScenarioId[] = ["hit", "rag", "follow"];

function useCompact() {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const on = () => setCompact(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return compact;
}

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function pathPoints(steps: Step[], layout: "d" | "m"): Pt[][] {
  // segment i leads into steps[i]; the first step has nothing before it
  return steps.map((st, i) => {
    if (i === 0) return [NODES[st.node][layout]];
    const from = NODES[steps[i - 1].node][layout];
    const via = st.via?.[layout] ?? [];
    return [from, ...via, NODES[st.node][layout]];
  });
}

function polyAt(pts: Pt[], t: number): Pt {
  if (pts.length === 1) return pts[0];
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  let d = t * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const k = lens[i] ? Math.min(d / lens[i], 1) : 1;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    d -= lens[i];
  }
  return pts[pts.length - 1];
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function RequestPath() {
  const { locale } = useI18n();
  const compact = useCompact();
  const layout = compact ? "m" : "d";
  const [scenario, setScenario] = useState<ScenarioId>("rag");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [typedState, setTyped] = useState({ key: "", text: "" });
  const sc = SCENARIOS[scenario];
  const segs = pathPoints(sc.steps, layout);
  const last = sc.steps.length - 1;

  // dot position, animated along the segment that leads into the current step
  const [dot, setDot] = useState<Pt>(NODES.web[layout]);
  const raf = useRef(0);
  useEffect(() => {
    const pts = segs[step];
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const dur = reducedMotion() || pts.length === 1 ? 0 : 650 + 120 * (pts.length - 1);
    const tick = (now: number) => {
      const t = dur ? Math.min((now - start) / dur, 1) : 1;
      setDot(polyAt(pts, ease(t)));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
    // segs is derived from scenario/layout/step
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario, step, layout]);

  // autoplay
  const running = playing && step < last;
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setStep((x) => x + 1), 2600);
    return () => clearTimeout(id);
  }, [running, step]);

  // type the answer out once the request reaches the screen
  const typeKey = `${scenario}-${step}-${locale}`;
  const typed = typedState.key === typeKey ? typedState.text : "";
  useEffect(() => {
    if (step !== last) return;
    const words = sc.answer[locale].split(/(?<=\s)/);
    const instant = reducedMotion();
    let i = instant ? words.length - 1 : 0;
    let id: ReturnType<typeof setTimeout>;
    const next = () => {
      i++;
      setTyped({ key: typeKey, text: words.slice(0, i).join("") });
      if (i < words.length) id = setTimeout(next, sc.fromCache ? 20 + Math.random() * 10 : 70 + Math.random() * 60);
    };
    id = setTimeout(next, instant ? 0 : 300);
    return () => clearTimeout(id);
  }, [step, last, sc, locale, typeKey]);

  // start playing the first time the diagram scrolls into view
  const root = useRef<HTMLDivElement>(null); // the diagram stage
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setPlaying(true);
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const choose = (id: ScenarioId) => {
    setScenario(id);
    setStep(0);
    setPlaying(true);
  };

  const cur = sc.steps[step];
  const visited = new Set(sc.steps.slice(0, step + 1).map((x) => x.node));
  const onPath = new Set(sc.steps.map((x) => x.node));
  const vb = compact ? "0 0 400 740" : "0 0 1000 540";

  const t = {
    tr: {
      pick: "Bir senaryo seç",
      play: "Oynat",
      pause: "Duraklat",
      replay: "Baştan",
      prev: "Önceki adım",
      next: "Sonraki adım",
      step: "Adım",
      mine: "Benim yazdığım",
      team: "Takım arkadaşlarımın",
      q: "Soru",
      a: "Ekrana gelen",
      fromCache: "cache'ten, model çağrılmadan",
      fromModel: "modelden, token token",
      wait: "İstek yolda…",
    },
    en: {
      pick: "Pick a scenario",
      play: "Play",
      pause: "Pause",
      replay: "Replay",
      prev: "Previous step",
      next: "Next step",
      step: "Step",
      mine: "Written by me",
      team: "Written by teammates",
      q: "Question",
      a: "On screen",
      fromCache: "from the cache, no model call",
      fromModel: "from the model, token by token",
      wait: "The request is on its way…",
    },
  }[locale];

  return (
    <div className="rp">
      <div className="rp__scenarios" role="group" aria-label={t.pick}>
        {ORDER.map((id) => (
          <button
            key={id}
            className={`filter ${scenario === id ? "filter--on" : ""}`}
            aria-pressed={scenario === id}
            onClick={() => choose(id)}
          >
            <span className="filter__dot" aria-hidden="true" />
            {SCENARIOS[id].label[locale]}
          </button>
        ))}
      </div>

      <p className="rp__question">
        <span className="label label--dim">{t.q}</span>
        <span>“{sc.question[locale]}”</span>
      </p>

      <div className="rp__stage" ref={root}>
        <svg className="rp__svg" viewBox={vb} role="img" aria-label={cur.title[locale]}>
          {/* every route this scenario can take, drawn faintly */}
          {segs.slice(1).map((pts, i) => (
            <polyline
              key={`${scenario}-${i}`}
              points={pts.map((p) => p.join(",")).join(" ")}
              className={`rp__edge ${i + 1 <= step ? "rp__edge--done" : ""}`}
            />
          ))}

          {(Object.keys(NODES) as NodeId[]).map((id) => {
            const n = NODES[id];
            const [x, y] = n[layout];
            const active = cur.node === id;
            return (
              <g
                key={id}
                className={`rp__node rp__node--${n.owner} ${onPath.has(id) ? "" : "rp__node--off"} ${
                  visited.has(id) ? "rp__node--seen" : ""
                } ${active ? "rp__node--active" : ""}`}
                transform={`translate(${x} ${y})`}
              >
                <circle r="27" className="rp__ring" />
                <circle r="9" className="rp__core" />
                <text y="52" className="rp__name">
                  {n.name[locale]}
                </text>
                <text y="70" className="rp__sub">
                  {id === "qdrant" && locale === "en" ? "vector DB" : n.sub}
                </text>
              </g>
            );
          })}

          <g className="rp__packet" transform={`translate(${dot[0]} ${dot[1]})`}>
            <circle r="16" className="rp__halo" />
            <circle r="8" className="rp__dot" />
          </g>
        </svg>

        <ul className="rp__legend label">
          <li>
            <span className="rp__key rp__key--me" />
            {t.mine}
          </li>
          <li>
            <span className="rp__key rp__key--team" />
            {t.team}
          </li>
        </ul>
      </div>

      <div className="rp__panel" aria-live="polite">
        <div className="rp__controls">
          <span className="label label--dim">
            {t.step} {step + 1}/{sc.steps.length}
          </span>
          <button className="tool" onClick={() => { setPlaying(false); setStep((x) => Math.max(0, x - 1)); }} disabled={step === 0}>
            ‹ {t.prev}
          </button>
          <button
            className="tool tool__on"
            onClick={() => {
              if (step >= last) {
                setStep(0);
                setPlaying(true);
              } else setPlaying((p) => !p);
            }}
          >
            {step >= last ? t.replay : running ? t.pause : t.play}
          </button>
          <button className="tool" onClick={() => { setPlaying(false); setStep((x) => Math.min(last, x + 1)); }} disabled={step >= last}>
            {t.next} ›
          </button>
        </div>
        <div className="rp__progress" aria-hidden="true">
          {sc.steps.map((_, i) => (
            <button
              key={i}
              tabIndex={-1}
              className={`rp__tick ${i <= step ? "rp__tick--on" : ""}`}
              onClick={() => { setPlaying(false); setStep(i); }}
            />
          ))}
        </div>

        <div className="rp__text">
        <h3 className="rp__title">
          <span className={`rp__owner rp__owner--${NODES[cur.node].owner}`} />
          {cur.title[locale]}
        </h3>
        <p className="rp__body">{cur.body[locale]}</p>
        {cur.code && <code className="rp__code">{cur.code}</code>}
        </div>

        <div className="rp__screen">
          <span className="label label--dim">
            {t.a}
            {step === last && ` — ${sc.fromCache ? t.fromCache : t.fromModel}`}
          </span>
          <p>
            {step === last ? typed : <span className="label--dim">{t.wait}</span>}
            {step === last && typed.length < sc.answer[locale].length && <span className="rp__caret" />}
          </p>
        </div>
      </div>
    </div>
  );
}
