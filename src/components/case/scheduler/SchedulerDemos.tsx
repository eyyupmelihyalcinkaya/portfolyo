"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

/*
 * Mirrors the project's scheduler: one worker thread takes due tasks from a
 * priority queue (by time, then insertion order) and runs them through
 * Dependency → Logging → Execution → Recurring handlers.
 *  - sequential: task i is due at start + 2·i and depends on task i−1
 *  - parallel:   every task is due at start, no dependencies
 *  - conditional: the first is due at start; the rest at start + 2, all depending on the first
 * A task whose dependency isn't done is pushed back (to the dependency's time + 1 s,
 * or 5 s); if the dependency failed, it never becomes runnable.
 */
type Mode = "sequential" | "parallel" | "conditional";
type Def = { key: string; dur: number };
const TASKS: Def[] = [
  { key: "alarm", dur: 1 },
  { key: "email", dur: 3 },
  { key: "cleanup", dur: 4 },
  { key: "note", dur: 1 },
];
const AXIS = 16; // seconds drawn

type Seg = { kind: "wait" | "run" | "fail" | "blocked"; from: number; to: number };
type Result = { segs: Seg[]; status: "done" | "failed" | "blocked" }[];

function simulate(mode: Mode, fails: boolean[]): Result {
  type T = { i: number; due: number; first: number; deps: number[]; status: "pending" | "done" | "failed" | "blocked"; start?: number; end?: number; order: number };
  let order = 0;
  const ts: T[] = TASKS.map((_, i) => {
    const due = mode === "sequential" ? 2 * i : mode === "parallel" ? 0 : i === 0 ? 0 : 2;
    const deps = mode === "sequential" ? (i ? [i - 1] : []) : mode === "conditional" && i ? [0] : [];
    return { i, due, first: due, deps, status: "pending", order: order++ };
  });
  let clock = 0;
  for (let guard = 0; guard < 200; guard++) {
    const open = ts.filter((t) => t.status === "pending");
    if (!open.length) break;
    open.sort((a, b) => a.due - b.due || a.order - b.order);
    const t = open[0];
    clock = Math.max(clock, t.due);
    if (clock > AXIS) break;
    const blocking = t.deps.map((d) => ts[d]).find((d) => d.status !== "done");
    if (blocking) {
      if (blocking.status === "failed" || blocking.status === "blocked") {
        t.status = "blocked"; // keeps being pushed back forever; it never runs
        continue;
      }
      t.due = blocking.due > clock ? blocking.due + 1 : clock + 5;
      t.order = order++;
      continue;
    }
    t.start = clock;
    t.end = clock + TASKS[t.i].dur;
    clock = t.end;
    t.status = fails[t.i] ? "failed" : "done";
  }
  return ts.map((t) => {
    const segs: Seg[] = [];
    if (t.status === "blocked" || t.start === undefined) {
      segs.push({ kind: "blocked", from: t.first, to: AXIS });
      return { segs, status: "blocked" as const };
    }
    if (t.start > t.first) segs.push({ kind: "wait", from: t.first, to: t.start });
    segs.push({ kind: t.status === "failed" ? "fail" : "run", from: t.start, to: t.end! });
    return { segs, status: t.status === "failed" ? ("failed" as const) : ("done" as const) };
  });
}

export function BundleSim() {
  const { locale } = useI18n();
  const [mode, setMode] = useState<Mode>("sequential");
  const [fails, setFails] = useState([false, false, false, false]);
  const [head, setHead] = useState(AXIS);
  const raf = useRef(0);
  const res = useMemo(() => simulate(mode, fails), [mode, fails]);

  const play = () => {
    cancelAnimationFrame(raf.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setHead(AXIS);
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / 4000, 1);
      setHead(p * AXIS);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const t = {
    tr: {
      modes: { sequential: "Sıralı", parallel: "Paralel", conditional: "Koşullu" },
      modeNote: {
        sequential: "Her görev bir öncekine bağlı. Önceki bitmeden başlayamaz.",
        parallel: "Hepsi aynı anda zamanlanır, birbirini beklemez. Tek worker olduğu için sırayla koşarlar ama aralarında bağımlılık yok.",
        conditional: "Diğer hepsi ilk göreve bağlı. İlk görev başarısız olursa hiçbiri çalışmaz.",
      },
      names: { alarm: "Alarm", email: "E-posta gönder", cleanup: "Dosya temizliği", note: "Not oluştur" } as Record<string, string>,
      fail: "hata versin",
      run: "Paketi çalıştır",
      legend: { wait: "bağımlılık bekleniyor", run: "çalışıyor", fail: "başarısız", blocked: "hiç çalışmıyor" },
      sec: "sn",
      code: "Aynı paket kodda",
      note: "Süreler temsili.",
    },
    en: {
      modes: { sequential: "Sequential", parallel: "Parallel", conditional: "Conditional" },
      modeNote: {
        sequential: "Each task depends on the one before. It can't start until that one finishes.",
        parallel: "All are scheduled at the same moment and don't wait for each other. With one worker they still run one by one, but with no dependencies between them.",
        conditional: "Every other task depends on the first. If the first fails, none of them run.",
      },
      names: { alarm: "Alarm", email: "Send email", cleanup: "File cleanup", note: "Create note" } as Record<string, string>,
      fail: "make it fail",
      run: "Run the bundle",
      legend: { wait: "waiting on dependency", run: "running", fail: "failed", blocked: "never runs" },
      sec: "s",
      code: "The same bundle in code",
      note: "Durations are illustrative.",
    },
  }[locale];

  const X0 = 170;
  const W = 800;
  const x = (s: number) => X0 + (s / AXIS) * W;
  const cls: Record<string, string> = { alarm: "AlarmCommand", email: "EmailCommand", cleanup: "CleanupCommand", note: "NoteCommand" };
  const code =
    mode === "sequential"
      ? `TaskChainBuilder("${locale === "tr" ? "sabah" : "morning"}")\n${TASKS.map((d) => `    .then(${cls[d.key]}(...))`).join("\n")}\n    .build()`
      : `bundle = TaskBundle("${locale === "tr" ? "sabah" : "morning"}")\n${TASKS.map((d) => `bundle.add_task(${cls[d.key]}(...))`).join("\n")}\nbundle.set_execution_mode("${mode}")\nscheduler.schedule_bundle(bundle)`;

  return (
    <div className="bs">
      <div className="rp__scenarios" role="group">
        {(Object.keys(t.modes) as Mode[]).map((m) => (
          <button key={m} className={`filter ${mode === m ? "filter--on" : ""}`} aria-pressed={mode === m} onClick={() => setMode(m)}>
            <span className="filter__dot" aria-hidden="true" />
            {t.modes[m]}
          </button>
        ))}
      </div>
      <p className="case-note case-note--top">{t.modeNote[mode]}</p>

      <div className="bs__tasks">
        {TASKS.map((d, i) => (
          <label key={d.key} className="ds__toggle label">
            <input type="checkbox" checked={fails[i]} onChange={(e) => setFails((f) => f.map((v, j) => (j === i ? e.target.checked : v)))} />
            {t.names[d.key]}: {t.fail}
          </label>
        ))}
        <button className="qs__btn qs__btn--on" onClick={play}>
          {t.run}
        </button>
      </div>

      <div className="qt__scroll">
        <svg viewBox="0 0 1000 250" className="bs__svg" role="img" aria-label={t.modes[mode]}>
          <defs>
            <clipPath id="bs-clip">
              <rect x="0" y="0" width={x(head)} height="250" />
            </clipPath>
          </defs>
          {Array.from({ length: AXIS / 2 + 1 }, (_, k) => (
            <g key={k}>
              <line x1={x(k * 2)} x2={x(k * 2)} y1="10" y2="214" className="bs__grid" />
              <text x={x(k * 2)} y="234" className="bs__tick">
                {k * 2} {t.sec}
              </text>
            </g>
          ))}
          {TASKS.map((d, i) => (
            <text key={d.key} x="0" y={38 + i * 50} className="bs__label">
              {t.names[d.key]}
            </text>
          ))}
          <g clipPath="url(#bs-clip)">
            {res.map((r, i) =>
              r.segs.map((s, k) => (
                <rect
                  key={`${i}-${k}`}
                  x={x(s.from)}
                  y={20 + i * 50}
                  width={Math.max(3, x(s.to) - x(s.from))}
                  height="28"
                  rx="5"
                  className={`bs__seg bs__seg--${s.kind}`}
                />
              )),
            )}
          </g>
          <line x1={x(head)} x2={x(head)} y1="10" y2="216" className="sk__head" />
        </svg>
      </div>
      <ul className="bs__legend label">
        {(Object.keys(t.legend) as (keyof typeof t.legend)[]).map((k) => (
          <li key={k}>
            <span className={`bs__key bs__seg--${k}`} />
            {t.legend[k]}
          </li>
        ))}
      </ul>

      <span className="label label--dim">{t.code}</span>
      <pre className="pd__code">{code}</pre>
      <p className="label label--dim sk__note">{t.note}</p>
    </div>
  );
}

/* ---------- recurrence ---------- */

export function RecurrenceSim() {
  const { locale } = useI18n();
  const [interval, setInterval_] = useState(10);
  const [dur, setDur] = useState(3);
  const [limit, setLimit] = useState<number | null>(4);
  const SPAN = 60;

  const runs: { start: number; end: number }[] = [];
  let tNow = 0;
  for (let n = 0; n < 40; n++) {
    const start = tNow;
    if (start > SPAN) break;
    runs.push({ start, end: start + dur });
    if (limit !== null && runs.length >= limit) break;
    tNow = start + dur + interval; // next run = end of this run + interval
  }
  const ideal = Array.from({ length: Math.floor(SPAN / interval) + 1 }, (_, k) => k * interval);
  const drift = runs.length > 1 ? runs[runs.length - 1].start - (runs.length - 1) * interval : 0;

  const X0 = 20;
  const W = 950;
  const x = (s: number) => X0 + (Math.min(s, SPAN) / SPAN) * W;

  const t = {
    tr: {
      every: "Her",
      unit: "dakikada bir",
      dur: "Görev süresi (dk)",
      limit: "Tekrar sayısı",
      inf: "Sonsuz",
      log: (n: number, rem: number | null) =>
        rem === null ? `${n}. çalışma bitti, sonsuz tekrar.` : rem === 0 ? `Planlanan ${n} çalışmanın hepsi tamamlandı.` : `${n}. çalışma bitti, ${rem} tekrar kaldı.`,
      drift: (d: number) => `Bir sonraki çalışma, önceki çalışmanın bittiği ana aralık eklenerek hesaplanıyor. Bu yüzden ${runs.length}. çalışma, sabit saat çizelgesine göre ${d} dk kaymış durumda.`,
      ideal: "Sabit saat çizelgesi",
      real: "Gerçek çalışmalar",
    },
    en: {
      every: "Every",
      unit: "minutes",
      dur: "Task duration (min)",
      limit: "Repeat count",
      inf: "Forever",
      log: (n: number, rem: number | null) =>
        rem === null ? `Run ${n} finished, repeating forever.` : rem === 0 ? `All ${n} scheduled runs completed.` : `Run ${n} finished, ${rem} runs remaining.`,
      drift: (d: number) => `The next run is computed by adding the interval to when the previous run finished, so run ${runs.length} has drifted ${d} min from a fixed clock schedule.`,
      ideal: "Fixed clock schedule",
      real: "Actual runs",
    },
  }[locale];

  return (
    <div className="rc">
      <div className="rc__controls">
        <label className="cp__field">
          <span className="label label--dim">
            {t.every} <strong className="cp__num">{interval}</strong> {t.unit}
          </span>
          <input type="range" min={2} max={20} value={interval} onChange={(e) => setInterval_(+e.target.value)} />
        </label>
        <label className="cp__field">
          <span className="label label--dim">
            {t.dur} <strong className="cp__num">{dur}</strong>
          </span>
          <input type="range" min={0} max={8} value={dur} onChange={(e) => setDur(+e.target.value)} />
        </label>
        <div className="cp__field">
          <span className="label label--dim">{t.limit}</span>
          <div className="ne__presets">
            {[2, 4, 6, null].map((n) => (
              <button key={String(n)} className={`tool ${limit === n ? "tool__on" : ""}`} onClick={() => setLimit(n)}>
                {n ?? t.inf}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="qt__scroll">
        <svg viewBox="0 0 1000 150" className="bs__svg" role="img" aria-label={t.real}>
          <text x={X0} y="20" className="bs__tick">
            {t.ideal}
          </text>
          {ideal.map((s) => (
            <line key={s} x1={x(s)} x2={x(s)} y1="30" y2="52" className="rc__ideal" />
          ))}
          <text x={X0} y="84" className="bs__tick">
            {t.real}
          </text>
          {runs.map((r, k) => (
            <rect key={k} x={x(r.start)} y="94" width={Math.max(4, x(r.end) - x(r.start))} height="28" rx="5" className="bs__seg bs__seg--run" />
          ))}
          <line x1={X0} x2={X0 + W} y1="138" y2="138" className="bs__grid" />
        </svg>
      </div>
      <ol className="rc__log">
        {runs.map((_, k) => (
          <li key={k} className="label">
            {t.log(k + 1, limit === null ? null : limit - (k + 1))}
          </li>
        ))}
      </ol>
      {dur > 0 && runs.length > 1 && <p className="case-note">{t.drift(drift)}</p>}
    </div>
  );
}
