"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

/*
 * One WebSocket per open panel. The server reads the metrics, pushes them,
 * sleeps 3 s and repeats; if a read fails it pushes an error and waits 5 s.
 * When the browser disconnects, the loop ends and the database is no longer queried.
 * The numbers below are a random walk, for illustration.
 */
type Frame = { hit: number; mem: number; error?: boolean };

export function LiveMetrics() {
  const { locale } = useI18n();
  const [open, setOpen] = useState(false);
  const [down, setDown] = useState(false);
  const [frames, setFrames] = useState<Frame[]>([]);
  const [pulse, setPulse] = useState(0);
  const [queries, setQueries] = useState(0);
  const last = useRef<Frame>({ hit: 94, mem: 410 });
  const downRef = useRef(down);
  useEffect(() => {
    downRef.current = down;
  }, [down]);

  useEffect(() => {
    if (!open) return;
    let id: ReturnType<typeof setTimeout>;
    const loop = () => {
      setQueries((q) => q + 1);
      let f: Frame;
      if (downRef.current) {
        f = { ...last.current, error: true };
      } else {
        const p = last.current;
        f = {
          hit: Math.max(80, Math.min(99.5, p.hit + (Math.random() - 0.5) * 3)),
          mem: Math.max(300, Math.min(900, p.mem + (Math.random() - 0.4) * 30)),
        };
        last.current = f;
      }
      setFrames((all) => [...all.slice(-23), f]);
      setPulse((n) => n + 1);
      id = setTimeout(loop, f.error ? 5000 : 3000);
    };
    id = setTimeout(loop, 300);
    return () => clearTimeout(id);
  }, [open]);

  const cur = frames[frames.length - 1];
  const ok = frames.filter((f) => !f.error);
  const pts = ok.map((f, i) => `${(i / 23) * 300},${60 - ((f.hit - 80) / 20) * 56}`).join(" ");

  const t = {
    tr: {
      connect: "Paneli aç",
      close: "Paneli kapat",
      fail: down ? "Redis'i geri getir" : "Redis'e ulaşılamasın",
      server: "Vaultpane sunucusu",
      browser: "Tarayıcı",
      hit: "Hit oranı",
      mem: "Bellek",
      err: "Okuma başarısız; sunucu 5 sn bekleyip tekrar deneyecek.",
      closed: "Bağlantı yok: sunucu veritabanını sorgulamıyor.",
      reads: "Sunucunun yaptığı okuma",
      note: "Değerler temsili. Her 3 saniyede bir tek bağlantı üzerinden yeni metrik gelir; tarayıcı istek atmaz.",
    },
    en: {
      connect: "Open the panel",
      close: "Close the panel",
      fail: down ? "Bring Redis back" : "Make Redis unreachable",
      server: "Vaultpane server",
      browser: "Browser",
      hit: "Hit rate",
      mem: "Memory",
      err: "Read failed; the server waits 5 s and tries again.",
      closed: "No connection: the server isn't querying the database.",
      reads: "Reads made by the server",
      note: "Values are illustrative. Every 3 seconds new metrics arrive over a single connection; the browser sends no requests.",
    },
  }[locale];

  return (
    <div className="lm">
      <div className="sk__buttons">
        <button className="qs__btn" onClick={() => setOpen((o) => !o)}>
          {open ? t.close : t.connect}
        </button>
        <button className="qs__btn" onClick={() => setDown((d) => !d)} disabled={!open}>
          {t.fail}
        </button>
      </div>

      <div className="lm__wire">
        <div className="lm__end">
          <strong>{t.server}</strong>
          <span className="label label--dim">
            {t.reads}: {queries}
          </span>
        </div>
        <div className={`lm__line ${open ? "lm__line--on" : ""}`}>
          {open && <span key={pulse} className={`lm__packet ${cur?.error ? "lm__packet--err" : ""}`} />}
        </div>
        <div className="lm__end lm__end--right">
          <strong>{t.browser}</strong>
          <span className="label label--dim">WebSocket</span>
        </div>
      </div>

      <div className="lm__tile" aria-live="polite">
        {!open ? (
          <p className="label label--dim">{t.closed}</p>
        ) : cur?.error ? (
          <p className="lm__err">{t.err}</p>
        ) : (
          <div className="lm__nums">
            <div>
              <span className="label label--dim">{t.hit}</span>
              <strong>{cur ? cur.hit.toFixed(1) : "…"}%</strong>
            </div>
            <div>
              <span className="label label--dim">{t.mem}</span>
              <strong>{cur ? Math.round(cur.mem) : "…"} MB</strong>
            </div>
            <svg viewBox="0 0 300 64" className="lm__spark" preserveAspectRatio="none" aria-hidden="true">
              {ok.length > 1 && <polyline points={pts} />}
            </svg>
          </div>
        )}
      </div>
      <p className="label label--dim sk__note">{t.note}</p>
    </div>
  );
}
