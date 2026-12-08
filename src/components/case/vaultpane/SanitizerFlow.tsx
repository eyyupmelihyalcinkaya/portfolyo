"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";

type Field = { raw: string | { tr: string; en: string }; meta?: string }; // no meta = blocked, never leaves the machine
type Tech = "redis" | "postgres" | "rabbitmq";

// Illustrative inputs. Only the fields the sanitizer keeps have a `meta` line.
const DATA: Record<Tech, Field[]> = {
  redis: [
    { raw: 'session:8f2a → {"email":"ayse@ornek.com","token":"eyJhbGci…"}' },
    { raw: "user:1042 → { name: Ayşe, phone: 0555… }" },
    { raw: "used_memory 412 MB / maxmemory 1024 MB", meta: "memory_percent: 40.2" },
    { raw: "keyspace_hits 98 211 · keyspace_misses 4 102", meta: "hit_rate: 96.0" },
    { raw: { tr: "session:* 4 120 anahtar · user:* 2 300 anahtar", en: "session:* 4,120 keys · user:* 2,300 keys" }, meta: 'key_patterns: [["session", 4120], ["user", 2300]]' },
    { raw: "evicted_keys 0 · connected_clients 14", meta: "evicted_keys: 0, connected_clients: 14" },
  ],
  postgres: [
    { raw: "users: (1042, 'Ayşe', 'ayse@ornek.com', '0555…')" },
    { raw: { tr: "orders tablosu 1,8 GB · users 240 MB", en: "orders table 1.8 GB · users 240 MB" }, meta: 'largest_tables: [{"orders", 1843}, {"users", 240}]' },
    {
      raw: {
        tr: "SELECT * FROM orders WHERE user_id = 1042 AND status = 'paid'  (ort. 840 ms, 3 120 çağrı)",
        en: "SELECT * FROM orders WHERE user_id = 1042 AND status = 'paid'  (avg 840 ms, 3,120 calls)",
      },
      meta: "SELECT * FROM orders WHERE user_id = ? AND status = ?  avg_ms: 840, calls: 3120",
    },
    { raw: { tr: "idx_orders_legacy: 0 tarama", en: "idx_orders_legacy: 0 scans" }, meta: 'unused_indexes: [{"idx_orders_legacy", 0}]' },
  ],
  rabbitmq: [
    { raw: { tr: 'mesaj gövdesi: {"order_id":1042,"card":"4111…"}', en: 'message body: {"order_id":1042,"card":"4111…"}' } },
    { raw: { tr: "emails kuyruğu: 1 204 mesaj, 0 consumer", en: "emails queue: 1,204 messages, 0 consumers" }, meta: 'queues: [{"emails", depth: 1204, consumers: 0}]' },
    { raw: { tr: "payments kuyruğunda dead-letter ayarı var", en: "payments queue has a dead-letter setting" }, meta: "has_dead_letters: true" },
    { raw: { tr: "toplam 3 kuyruk · 1 tanesinin consumer'ı yok", en: "3 queues in total · 1 has no consumer" }, meta: "queue_count: 3, queues_no_consumers: 1" },
  ],
};

export function SanitizerFlow() {
  const { locale } = useI18n();
  const [tech, setTech] = useState<Tech>("redis");
  const [step, setStep] = useState(-1);
  const fields = DATA[tech];

  useEffect(() => {
    if (step < 0 || step >= fields.length) return;
    const id = setTimeout(() => setStep((s) => s + 1), 520);
    return () => clearTimeout(id);
  }, [step, fields.length]);

  const t = {
    tr: {
      run: step < 0 ? "Analize gönder" : "Tekrar gönder",
      raw: "Senin makinende",
      filter: "Sanitizer",
      out: "Yapay zekâ sağlayıcısına giden",
      blocked: "gönderilmez",
      empty: "Gönder'e bas: her satır sırayla filtreden geçer.",
    },
    en: {
      run: step < 0 ? "Send for analysis" : "Send again",
      raw: "On your machine",
      filter: "Sanitizer",
      out: "Sent to the AI provider",
      blocked: "not sent",
      empty: "Press send: each line goes through the filter in turn.",
    },
  }[locale];

  const passed = fields.slice(0, Math.max(0, step)).filter((f) => f.meta);

  return (
    <div className="sf">
      <div className="sf__top">
        <div className="rp__scenarios" role="group">
          {(["redis", "postgres", "rabbitmq"] as Tech[]).map((k) => (
            <button
              key={k}
              className={`filter ${tech === k ? "filter--on" : ""}`}
              aria-pressed={tech === k}
              onClick={() => {
                setTech(k);
                setStep(-1);
              }}
            >
              <span className="filter__dot" aria-hidden="true" />
              {k === "redis" ? "Redis" : k === "postgres" ? "PostgreSQL" : "RabbitMQ"}
            </button>
          ))}
        </div>
        <button className="qs__btn" onClick={() => setStep(0)}>
          {t.run}
        </button>
      </div>

      <div className="sf__grid">
        <div className="sf__col">
          <span className="label label--dim">{t.raw}</span>
          <ul className="sf__raw">
            {fields.map((f, i) => {
              const state = i === step ? "now" : i < step ? (f.meta ? "pass" : "block") : "wait";
              return (
                <li key={tech + i} className={`sf__line sf__line--${state}`}>
                  <code>{typeof f.raw === "string" ? f.raw : f.raw[locale]}</code>
                  {state === "block" && <span className="sf__tag">{t.blocked}</span>}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="sf__gate" aria-hidden="true">
          <span className="label">{t.filter}</span>
          <svg viewBox="0 0 60 200" preserveAspectRatio="none">
            <path d="M 4 10 L 56 70 L 56 130 L 4 190" />
          </svg>
        </div>

        <div className="sf__col">
          <span className="label label--dim">{t.out}</span>
          <ul className="sf__out" aria-live="polite">
            {passed.length === 0 && <li className="label label--dim">{t.empty}</li>}
            {passed.map((f) => (
              <li key={f.meta} className="sf__meta">
                <code>{f.meta}</code>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Same two rules as Vaultpane's mask_query: quoted strings and bare numbers become "?". */
export function maskQuery(q: string) {
  const masked = q.replace(/'[^']*'/g, "?").replace(/\b\d+\b/g, "?");
  return masked.length > 300 ? masked.slice(0, 300) + "..." : masked;
}

export function QueryMasker() {
  const { locale } = useI18n();
  const [q, setQ] = useState("SELECT * FROM users WHERE email = 'ayse@ornek.com' AND age > 30 LIMIT 20");
  const out = maskQuery(q);
  const t = {
    tr: { in: "Bir SQL sorgusu yaz", out: "Yapay zekâya giden hali" },
    en: { in: "Type a SQL query", out: "What the AI sees" },
  }[locale];
  return (
    <div className="qm">
      <label className="qm__field">
        <span className="label label--dim">{t.in}</span>
        <textarea value={q} onChange={(e) => setQ(e.target.value)} rows={2} spellCheck={false} />
      </label>
      <div className="qm__field">
        <span className="label label--dim">{t.out}</span>
        <code className="rp__code qm__out">
          {out.split("?").map((part, i, arr) => (
            <span key={i}>
              {part}
              {i < arr.length - 1 && <mark>?</mark>}
            </span>
          ))}
        </code>
      </div>
    </div>
  );
}
