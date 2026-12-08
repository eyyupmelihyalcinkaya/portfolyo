"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

/*
 * Redis runs commands one at a time. This simulates one Redis thread serving
 * an app's small requests while a key listing runs, either as one KEYS call
 * or as a chain of SCAN calls the client re-issues after each reply.
 * All times are illustrative.
 */
const WINDOW = 3000; // ms on the axis
const REQ_EVERY = 150;
const REQ_COST = 10;
const WORK = 1400; // total time the listing needs either way
const SLICE = 35; // one SCAN call
const RTT = 25; // client round trip before the next SCAN

type Job = { kind: "req" | "list"; arrive: number; cost: number; start?: number; end?: number };

function simulate(mode: "keys" | "scan") {
  const reqs: Job[] = [];
  for (let t = 50; t < WINDOW; t += REQ_EVERY) reqs.push({ kind: "req", arrive: t, cost: REQ_COST });

  const pending: Job[] = [...reqs];
  const list: Job[] = [];
  const addList = (arrive: number, cost: number) => {
    const j: Job = { kind: "list", arrive, cost };
    list.push(j);
    pending.push(j);
  };
  let remaining = WORK;
  if (mode === "keys") {
    addList(400, WORK);
    remaining = 0;
  } else {
    addList(400, SLICE);
    remaining -= SLICE;
  }

  let clock = 0;
  const done: Job[] = [];
  while (pending.length) {
    pending.sort((a, b) => a.arrive - b.arrive);
    const ready = pending.filter((j) => j.arrive <= clock);
    const job = ready.length ? ready[0] : pending[0];
    pending.splice(pending.indexOf(job), 1);
    job.start = Math.max(clock, job.arrive);
    job.end = job.start + job.cost;
    clock = job.end;
    done.push(job);
    if (job.kind === "list" && mode === "scan" && remaining > 0) {
      addList(job.end + RTT, SLICE);
      remaining -= SLICE;
    }
  }
  const waits = reqs.map((r) => r.start! - r.arrive);
  return { jobs: done, reqs, list, maxWait: Math.max(...waits), slowReqs: waits.filter((w) => w > 50).length };
}

const X0 = 150;
const W = 820;
const x = (t: number) => X0 + (t / WINDOW) * W;

export function ScanVsKeys() {
  const { locale } = useI18n();
  const [mode, setMode] = useState<"keys" | "scan">("keys");
  const [head, setHead] = useState(WINDOW);
  const raf = useRef(0);
  const sim = useMemo(() => simulate(mode), [mode]);
  const other = useMemo(() => simulate(mode === "keys" ? "scan" : "keys"), [mode]);

  const play = (m: "keys" | "scan") => {
    setMode(m);
    cancelAnimationFrame(raf.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setHead(WINDOW);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / 4200, 1);
      setHead(p * WINDOW);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const t = {
    tr: {
      keys: "KEYS * ile listele",
      scan: "SCAN ile listele",
      redis: "Redis",
      thread: "tek thread",
      app: "Uygulamanın",
      appSub: "küçük istekleri",
      max: "En uzun bekleme",
      slow: "50 ms'den uzun bekleyen istek",
      vs: (m: number) => `diğer yöntemde ${m} ms`,
      note: "Süreler temsili; oran gerçeğe yakın. Turuncu bloklar listeleme işi, diğerleri uygulamanın istekleri. İstek çizgisinin uzunluğu beklediği süre.",
    },
    en: {
      keys: "List with KEYS *",
      scan: "List with SCAN",
      redis: "Redis",
      thread: "single thread",
      app: "The app's",
      appSub: "small requests",
      max: "Longest wait",
      slow: "requests waiting over 50 ms",
      vs: (m: number) => `${m} ms with the other method`,
      note: "Times are illustrative; the ratio is realistic. Orange blocks are the listing, the others are the app's requests. A request's line shows how long it waited.",
    },
  }[locale];

  return (
    <div className="sk">
      <div className="sk__buttons">
        <button className={`qs__btn ${mode === "keys" ? "qs__btn--on" : ""}`} onClick={() => play("keys")}>
          {t.keys}
        </button>
        <button className={`qs__btn ${mode === "scan" ? "qs__btn--on" : ""}`} onClick={() => play("scan")}>
          {t.scan}
        </button>
      </div>

      <div className="qt__scroll">
        <svg className="sk__svg" viewBox="0 0 1000 220" role="img" aria-label={`${t.max}: ${sim.maxWait} ms`}>
          <defs>
            <clipPath id="sk-clip">
              <rect x="0" y="0" width={x(head)} height="220" />
            </clipPath>
          </defs>
          <text x="0" y="62" className="sk__lane">{t.redis}</text>
          <text x="0" y="80" className="sk__lanesub">{t.thread}</text>
          <text x="0" y="152" className="sk__lane">{t.app}</text>
          <text x="0" y="170" className="sk__lanesub">{t.appSub}</text>
          <line x1={X0} x2={X0 + W} y1="96" y2="96" className="sk__axis" />
          <line x1={X0} x2={X0 + W} y1="190" y2="190" className="sk__axis" />

          <g clipPath="url(#sk-clip)">
            {sim.jobs.map((j, i) => (
              <rect
                key={i}
                x={x(j.start!)}
                y="48"
                width={Math.max(2, x(j.end!) - x(j.start!))}
                height="40"
                rx="3"
                className={j.kind === "list" ? "sk__list" : "sk__req"}
              />
            ))}
            {sim.reqs.map((r, i) => {
              const wait = r.start! - r.arrive;
              const slow = wait > 50;
              return (
                <g key={i} className={slow ? "sk__wait sk__wait--slow" : "sk__wait"}>
                  <line x1={x(r.arrive)} x2={x(r.start!)} y1={150 + (i % 2) * 14} y2={150 + (i % 2) * 14} />
                  <circle cx={x(r.arrive)} cy={150 + (i % 2) * 14} r="3.5" />
                </g>
              );
            })}
          </g>
          <line x1={x(head)} x2={x(head)} y1="36" y2="196" className="sk__head" />
        </svg>
      </div>

      <dl className="sk__stats" aria-live="polite">
        <div>
          <dt className="label label--dim">{t.max}</dt>
          <dd>
            <strong>{sim.maxWait} ms</strong>
            <span className="label label--dim">{t.vs(other.maxWait)}</span>
          </dd>
        </div>
        <div>
          <dt className="label label--dim">{t.slow}</dt>
          <dd>
            <strong>
              {sim.slowReqs}/{sim.reqs.length}
            </strong>
          </dd>
        </div>
      </dl>
      <p className="label label--dim sk__note">{t.note}</p>
    </div>
  );
}
