"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

type Kind = "ok" | "transient" | "down" | "bad";
type State = "queued" | "work" | "retry" | "dlq" | "done";
type LogEntry = { k: "pub" | "take" | "ok" | "retry" | "back" | "dlq" | "rej"; id?: number; n?: number; r?: string };
type Msg = { id: number; kind: Kind; state: State; retries: number; wait: number; slot: number; born: boolean; reason?: string };

const CAP = 8; // drawn capacity, illustrative
const WORKERS = 4; // drawn workers, illustrative
const MAX_RETRIES = 2; // illustrative
const TICK = 750;

type Pt = [number, number];
const PRODUCER: Pt = [90, 120];
const slotPos = (m: Msg, index: number): Pt => {
  if (m.born) return PRODUCER;
  switch (m.state) {
    case "queued":
      return [232 + index * 42, 120];
    case "work":
      return [668 + m.slot * 82, 120];
    case "retry":
      return [452 + index * 30, 332];
    case "dlq":
      return [56 + index * 28, 332];
    default:
      return [792 + index * 30, 332];
  }
};

export function QueueSim() {
  const { locale } = useI18n();
  const [msgs, setMsgsState] = useState<Msg[]>([]);
  const msgsRef = useRef<Msg[]>([]);
  const setMsgs = (next: Msg[]) => {
    msgsRef.current = next;
    setMsgsState(next);
  };
  const [log, setLog] = useState<(LogEntry & { seq: number })[]>([]);
  const logSeq = useRef(0);
  const [flash, setFlash] = useState(0);
  const seq = useRef(1);

  const t = {
    tr: {
      ok: "Normal istek",
      transient: "Geçici hata",
      down: "Model kapalı",
      bad: "Bozuk JSON",
      burst: "10 istek birden",
      reset: "Temizle",
      producer: "Yayıncı",
      main: "Ana kuyruk",
      mainNote: "sınırlı kapasite · dolunca reddeder",
      workers: "Worker havuzu",
      workersNote: "temsili, sayılar küçültüldü",
      stream: "Redis Stream",
      retry: "Retry kuyruğu",
      retryNote: "bekler, sonra ana kuyruğa döner",
      dlq: "Dead letter kuyruğu",
      dlqNote: "incelenmek üzere saklanır",
      streamNote: "cevabın token'ları",
      eTransient: "geçici hata",
      eBack: "TTL doldu",
      ePerm: "kalıcı hata / deneme bitti",
      eOk: "token'lar",
      rejected: "Kuyruk dolu: yayın reddedildi. API isteği bekletmeden hata döner, kullanıcıya tekrar denemesini söyler.",
      speed: "Süreler hızlandırıldı; bir mesajın üstüne gelince kaç kez denendiğini görürsün.",
      tries: "deneme",
      why: "sebep",
      reasons: { invalid_json: "bozuk mesaj", retry_exhausted: "deneme hakkı bitti" } as Record<string, string>,
      logTitle: "Log",
      l: {
        pub: (id: number) => `#${id} kuyruğa yazıldı`,
        take: (id: number) => `#${id} worker tarafından alındı`,
        ok: (id: number) => `#${id} tamamlandı → Redis Stream`,
        retry: (id: number, n: number) => `#${id} TransientError, retry ${n}`,
        back: (id: number) => `#${id} TTL doldu, ana kuyruğa döndü`,
        dlq: (id: number, r: string) => `#${id} dead letter kuyruğuna gitti (${r})`,
        rej: "yayın reddedildi: kuyruk dolu",
      },
    },
    en: {
      ok: "Normal request",
      transient: "Transient error",
      down: "Model down",
      bad: "Malformed JSON",
      burst: "10 at once",
      reset: "Clear",
      producer: "Publisher",
      main: "Main queue",
      mainNote: "bounded · rejects when full",
      workers: "Worker pool",
      workersNote: "illustrative, scaled down",
      stream: "Redis Stream",
      retry: "Retry queue",
      retryNote: "waits, then returns to main",
      dlq: "Dead letter queue",
      dlqNote: "kept for inspection",
      streamNote: "the answer's tokens",
      eTransient: "transient error",
      eBack: "TTL expired",
      ePerm: "permanent / retries used up",
      eOk: "tokens",
      rejected: "Queue full: publish rejected. The API returns an error right away and asks the user to try again.",
      speed: "Timings are sped up; hover a message to see how often it was tried.",
      tries: "tries",
      why: "reason",
      reasons: { invalid_json: "malformed message", retry_exhausted: "retries used up" } as Record<string, string>,
      logTitle: "Log",
      l: {
        pub: (id: number) => `#${id} published`,
        take: (id: number) => `#${id} taken by a worker`,
        ok: (id: number) => `#${id} done → Redis Stream`,
        retry: (id: number, n: number) => `#${id} TransientError, retry ${n}`,
        back: (id: number) => `#${id} TTL expired, back on the main queue`,
        dlq: (id: number, r: string) => `#${id} dead-lettered (${r})`,
        rej: "publish rejected: queue full",
      },
    },
  }[locale];

  const fmt = (e: LogEntry) => {
    const L = t.l;
    switch (e.k) {
      case "pub": return L.pub(e.id!);
      case "take": return L.take(e.id!);
      case "ok": return L.ok(e.id!);
      case "retry": return L.retry(e.id!, e.n!);
      case "back": return L.back(e.id!);
      case "dlq": return L.dlq(e.id!, t.reasons[e.r!] ?? e.r!);
      default: return L.rej;
    }
  };

  const push = (lines: LogEntry[]) => {
    if (!lines.length) return;
    const newest = [...lines].reverse().map((e) => ({ ...e, seq: logSeq.current++ }));
    setLog((l) => [...newest, ...l].slice(0, 6));
  };

  const publish = (kind: Kind, n = 1) => {
    const next = [...msgsRef.current];
    const lines: LogEntry[] = [];
    let rejected = false;
    for (let i = 0; i < n; i++) {
      if (next.filter((m) => m.state === "queued").length >= CAP) {
        rejected = true;
        lines.push({ k: "rej" });
        continue;
      }
      const id = seq.current++;
      next.push({ id, kind, state: "queued", retries: 0, wait: 0, slot: -1, born: true });
      lines.push({ k: "pub", id });
    }
    if (rejected) setFlash((f) => f + 1);
    push(lines);
    setMsgs(next);
    // let the new dots render at the producer first, then slide into the queue
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setMsgs(msgsRef.current.map((m) => (m.born ? { ...m, born: false } : m)))),
    );
  };

  useEffect(() => {
    const id = setInterval(() => {
      const cur = msgsRef.current;
      if (!cur.some((m) => m.state === "queued" || m.state === "work" || m.state === "retry")) return;
      const lines: LogEntry[] = [];
      let next = cur.map((m) => ({ ...m }));

      for (const m of next) {
        if (m.state === "retry" && --m.wait <= 0) {
          m.state = "queued";
          lines.push({ k: "back", id: m.id });
        } else if (m.state === "work" && --m.wait <= 0) {
          const fails = m.kind === "down" || (m.kind === "transient" && m.retries === 0);
          if (m.kind === "bad") {
            m.state = "dlq";
            m.reason = "invalid_json";
            lines.push({ k: "dlq", id: m.id, r: m.reason });
          } else if (!fails) {
            m.state = "done";
            lines.push({ k: "ok", id: m.id });
          } else if (m.retries < MAX_RETRIES) {
            m.retries++;
            m.state = "retry";
            m.wait = 3;
            lines.push({ k: "retry", id: m.id, n: m.retries });
          } else {
            m.state = "dlq";
            m.reason = "retry_exhausted";
            lines.push({ k: "dlq", id: m.id, r: m.reason });
          }
        }
      }

      const busy = new Set(next.filter((m) => m.state === "work").map((m) => m.slot));
      for (const m of next) {
        if (busy.size >= WORKERS) break;
        if (m.state === "queued" && !m.born) {
          let slot = 0;
          while (busy.has(slot)) slot++;
          busy.add(slot);
          m.state = "work";
          m.slot = slot;
          m.wait = 2;
          lines.push({ k: "take", id: m.id });
        }
      }

      // keep the board readable: last 6 finished and 6 dead-lettered
      for (const st of ["done", "dlq"] as State[]) {
        const list = next.filter((m) => m.state === st);
        if (list.length > 6) {
          const drop = new Set(list.slice(0, list.length - 6).map((m) => m.id));
          next = next.filter((m) => !drop.has(m.id));
        }
      }
      push(lines);
      setMsgs(next);
    }, TICK);
    return () => clearInterval(id);
  }, []);

  // index of each message inside its own zone, in arrival order
  const indexIn = new Map<number, number>();
  const counters: Record<string, number> = {};
  for (const m of msgs) {
    const k = m.born ? "born" : m.state;
    indexIn.set(m.id, counters[k] ?? 0);
    counters[k] = (counters[k] ?? 0) + 1;
  }

  const box = (x: number, y: number, w: number, h: number, title: string, note: string, extra = "") => (
    <g className={`qt__box ${extra}`}>
      <rect x={x} y={y} width={w} height={h} rx="10" />
      <text x={x} y={y - 12} className="qt__title">
        {title}
      </text>
      <text x={x} y={y + h + 22} className="qt__note">
        {note}
      </text>
    </g>
  );

  const edge = (d: string, label: string, lx: number, ly: number, extra = "") => (
    <g className={`qt__edge ${extra}`}>
      <path d={d} markerEnd="url(#qt-arrow)" />
      <text x={lx} y={ly} className="qt__elabel">
        {label}
      </text>
    </g>
  );

  return (
    <div className="qs">
      <div className="qs__buttons">
        {(["ok", "transient", "down", "bad"] as Kind[]).map((k) => (
          <button key={k} className="qs__btn" onClick={() => publish(k)}>
            <span className={`qs__swatch qs__swatch--${k}`} aria-hidden="true" />
            {t[k]}
          </button>
        ))}
        <button className="qs__btn" onClick={() => publish("ok", 10)}>
          {t.burst}
        </button>
        <button
          className="tool"
          onClick={() => {
            setMsgs([]);
            setLog([]);
            setFlash(0);
          }}
        >
          {t.reset}
        </button>
      </div>

      <div className="qt__scroll">
        <svg className="qt" viewBox="0 50 1000 345" role="img" aria-label="RabbitMQ topology">
          <defs>
            <marker id="qt-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="qt__head" />
            </marker>
          </defs>

          {edge("M 150 120 L 196 120", "", 0, 0)}
          {edge("M 560 120 L 616 120", "prefetch", 562, 106)}
          {edge("M 880 170 L 880 296", t.eOk, 890, 240, "qt__edge--ok")}
          {edge("M 720 170 L 640 296", t.eTransient, 690, 232, "qt__edge--warn")}
          {edge("M 530 300 L 530 150", t.eBack, 540, 262, "qt__edge--back")}
          {edge("M 660 170 L 660 200 Q 660 210 650 210 L 320 210 Q 300 210 300 230 L 300 308", t.ePerm, 320, 200, "qt__edge--bad")}
          {edge("M 284 332 L 238 332", "", 0, 0, "qt__edge--bad")}

          <g className="qt__box">
            <rect x="30" y="95" width="120" height="50" rx="10" />
            <text x="90" y="125" className="qt__in">API</text>
            <text x="30" y="83" className="qt__title">
              {t.producer}
            </text>
          </g>
          {box(200, 95, 360, 50, t.main, t.mainNote, "qt__box--main")}
          {flash > 0 && (
            <rect key={flash} x="200" y="95" width="360" height="50" rx="10" className="qt__flash" />
          )}
          {Array.from({ length: CAP }, (_, i) => (
            <circle key={i} cx={232 + i * 42} cy={120} r="15" className="qt__slot" />
          ))}
          {box(620, 70, 350, 100, t.workers, t.workersNote)}
          {Array.from({ length: WORKERS }, (_, i) => (
            <g key={i} className="qt__worker">
              <rect x={668 + i * 82 - 26} y="94" width="52" height="52" rx="8" />
            </g>
          ))}
          {box(420, 300, 250, 64, t.retry, t.retryNote, "qt__box--retry")}
          <g className="qt__dlx">
            <path d="M 300 312 L 318 332 L 300 352 L 282 332 Z" />
            <text x="300" y="384" className="qt__note">DLX</text>
          </g>
          {box(30, 300, 210, 64, t.dlq, t.dlqNote, "qt__box--dlq")}
          {box(760, 300, 210, 64, t.stream, t.streamNote, "qt__box--ok")}

          {msgs.map((m) => {
            const [x, y] = slotPos(m, indexIn.get(m.id) ?? 0);
            return (
              <g key={m.id} className={`qt__msg qt__msg--${m.kind}`} style={{ transform: `translate(${x}px, ${y}px)` }}>
                <title>{`#${m.id}\n${t.tries}: ${m.retries + 1}${m.reason ? `\n${t.why}: ${t.reasons[m.reason] ?? m.reason}` : ""}`}</title>
                <circle r="13" />
                <text y="4">{m.retries > 0 ? `↻${m.retries}` : m.id}</text>
              </g>
            );
          })}
        </svg>
      </div>

      {flash > 0 && (
        <p className="qs__reject" key={flash} role="status">
          {t.rejected}
        </p>
      )}

      <div className="qs__log">
        <span className="label label--dim">
          {t.logTitle} · {t.speed}
        </span>
        <ol>
          {log.map((e) => (
            <li key={e.seq} className="label">
              {fmt(e)}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** Tokens published before the reader connects: lost with Pub/Sub, kept with a Stream. */
export function StreamReplay() {
  const { locale } = useI18n();
  const TOKENS =
    locale === "tr"
      ? ["Teslim", " tarihi", " staj", " yönergesinin", " ilgili", " maddesinde", " yazıyor."]
      : ["The", " deadline", " is", " set", " in", " the", " relevant", " article."];
  const LATE = 3;
  const [n, setN] = useState(-1);

  useEffect(() => {
    if (n < 0 || n >= TOKENS.length) return;
    const id = setTimeout(() => setN((x) => x + 1), 380);
    return () => clearTimeout(id);
  }, [n, TOKENS.length]);

  const connected = n >= LATE;
  const t = {
    tr: {
      play: n < 0 ? "Oynat" : "Tekrar oynat",
      prod: "Worker'ın yazdığı",
      pub: "Redis Pub/Sub ile okuyan",
      str: "Redis Stream ile okuyan",
      late: "İstemci 3 token geç bağlandı",
      waiting: "henüz bağlanmadı",
      pubNote: "Pub/Sub mesajı sadece o an dinleyene iletir. Geç bağlanan istemci cevabın başını hiç görmez.",
      strNote: "Stream mesajları saklar. Okuma 0-0'dan başladığı için geç bağlanan istemci her şeyi alır.",
    },
    en: {
      play: n < 0 ? "Play" : "Play again",
      prod: "Written by the worker",
      pub: "Read with Redis Pub/Sub",
      str: "Read with a Redis Stream",
      late: "The client connected 3 tokens late",
      waiting: "not connected yet",
      pubNote: "Pub/Sub only delivers to whoever is listening at that moment. A client that connects late never sees the start of the answer.",
      strNote: "A Stream keeps its entries. Reading starts at 0-0, so a late client still gets everything.",
    },
  }[locale];

  const shown = Math.max(0, Math.min(n, TOKENS.length));
  return (
    <div className="sr">
      <div className="sr__top">
        <button className="qs__btn" onClick={() => setN(0)}>
          {t.play}
        </button>
        <span className="label label--dim">{t.late}</span>
      </div>
      <div className="sr__rows">
        <div className="sr__row">
          <span className="label label--dim">{t.prod}</span>
          <p>
            {TOKENS.slice(0, shown).map((tok, i) => (
              <span key={i} className="sr__tok">
                {tok}
              </span>
            ))}
          </p>
        </div>
        <div className="sr__row">
          <span className="label label--dim">{t.pub}</span>
          <p>
            {!connected && n >= 0 && <span className="label label--dim">{t.waiting}</span>}
            {connected &&
              TOKENS.slice(0, shown).map((tok, i) => (
                <span key={i} className={`sr__tok ${i < LATE ? "sr__tok--lost" : ""}`}>
                  {tok}
                </span>
              ))}
          </p>
          <small>{t.pubNote}</small>
        </div>
        <div className="sr__row">
          <span className="label label--dim">{t.str}</span>
          <p>
            {!connected && n >= 0 && <span className="label label--dim">{t.waiting}</span>}
            {connected &&
              TOKENS.slice(0, shown).map((tok, i) => (
                <span key={i} className="sr__tok">
                  {tok}
                </span>
              ))}
          </p>
          <small>{t.strNote}</small>
        </div>
      </div>
    </div>
  );
}
