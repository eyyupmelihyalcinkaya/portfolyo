"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";

/*
 * Mirrors Vaultpane's discovery rule:
 *  1. a container labelled vaultpane.enable=true is taken as-is (type and name from labels)
 *  2. otherwise its *internal* port is matched against well-known ports
 *  3. the *host* port is what Vaultpane connects to
 */
const KNOWN: Record<number, string> = {
  5432: "postgresql",
  3306: "mysql",
  6379: "redis",
  5672: "rabbitmq",
  27017: "mongodb",
  9200: "elasticsearch",
};

type Box = { name: string; image: string; internal: number; host: number; label: boolean; labelType?: string; alias?: string };

const START: Box[] = [
  { name: "web", image: "node:20", internal: 3000, host: 3000, label: false },
  { name: "pg-main", image: "postgres:16", internal: 5432, host: 5432, label: false },
  { name: "cache", image: "redis:7", internal: 6379, host: 6380, label: false },
  { name: "broker", image: "rabbitmq:3", internal: 5672, host: 5672, label: false },
  { name: "reports", image: "acme/mysql-fork", internal: 3310, host: 3310, label: true, labelType: "mysql", alias: "Raporlar" },
  { name: "proxy", image: "nginx:1.27", internal: 80, host: 8080, label: false },
];

type Verdict = { kind: "label" | "port" | "none"; type?: string };

function judge(b: Box): Verdict {
  if (b.label) return { kind: "label", type: b.labelType ?? "unknown" };
  const t = KNOWN[b.internal];
  return t ? { kind: "port", type: t } : { kind: "none" };
}

export function DiscoverySim() {
  const { locale } = useI18n();
  const [boxes, setBoxes] = useState(START);
  const [cursor, setCursor] = useState(-1); // index being scanned; boxes.length = done
  const done = cursor >= boxes.length;

  useEffect(() => {
    if (cursor < 0 || cursor >= boxes.length) return;
    const id = setTimeout(() => setCursor((c) => c + 1), 650);
    return () => clearTimeout(id);
  }, [cursor, boxes.length]);

  const t = {
    tr: {
      scan: cursor < 0 ? "Container'ları tara" : "Tekrar tara",
      host: "Docker host",
      result: "Vaultpane'in bulduğu",
      none: "Henüz tarama yapılmadı.",
      label: "label ile",
      port: "port ile",
      skip: "atlandı",
      toggle: "vaultpane.enable label'ı",
      why: {
        label: (b: Box) => `Label var: tip "${b.labelType}", adı "${b.alias}". Port hiç kontrol edilmez.`,
        port: (b: Box, v: Verdict) =>
          b.host !== b.internal
            ? `İç port ${b.internal} → ${v.type}. Dışarıya ${b.host} olarak açılmış; bağlantı o porta yapılır.`
            : `İç port ${b.internal} → ${v.type}.`,
        none: (b: Box) => `Label yok, ${b.internal} bilinen bir veri portu değil.`,
      },
      hint: "Bir container'ın label'ını açıp kapatıp tekrar tara.",
    },
    en: {
      scan: cursor < 0 ? "Scan containers" : "Scan again",
      host: "Docker host",
      result: "Found by Vaultpane",
      none: "No scan yet.",
      label: "by label",
      port: "by port",
      skip: "skipped",
      toggle: "vaultpane.enable label",
      why: {
        label: (b: Box) => `Has the label: type "${b.labelType}", name "${b.alias}". Ports aren't checked at all.`,
        port: (b: Box, v: Verdict) =>
          b.host !== b.internal
            ? `Internal port ${b.internal} → ${v.type}. Published on host port ${b.host}, which is what Vaultpane connects to.`
            : `Internal port ${b.internal} → ${v.type}.`,
        none: (b: Box) => `No label, and ${b.internal} isn't a known data port.`,
      },
      hint: "Toggle a container's label and scan again.",
    },
  }[locale];

  const why = (b: Box) => {
    const v = judge(b);
    return v.kind === "label" ? t.why.label(b) : v.kind === "port" ? t.why.port(b, v) : t.why.none(b);
  };

  const found = boxes.slice(0, Math.max(0, cursor)).map((b) => ({ b, v: judge(b) })).filter((x) => x.v.kind !== "none");

  return (
    <div className="ds">
      <div className="ds__top">
        <button className="qs__btn" onClick={() => setCursor(0)}>
          {t.scan}
        </button>
        <span className="label label--dim">{t.hint}</span>
      </div>

      <div className="ds__grid">
        <div className="ds__host">
          <span className="label label--dim ds__hostlabel">{t.host}</span>
          <ul className="ds__boxes">
            {boxes.map((b, i) => {
              const v = judge(b);
              const state = cursor === i ? "scanning" : i < cursor ? (v.kind === "none" ? "skip" : v.kind) : "idle";
              return (
                <li key={b.name} className={`ds__box ds__box--${state}`}>
                  <div className="ds__head">
                    <strong>{b.name}</strong>
                    <span className="label label--dim">{b.image}</span>
                  </div>
                  <div className="ds__ports label">
                    <span>
                      {b.host}
                      <i aria-hidden="true">→</i>
                      {b.internal}
                    </span>
                    {i < cursor && (
                      <span className={`ds__badge ds__badge--${v.kind}`}>
                        {v.kind === "label" ? t.label : v.kind === "port" ? t.port : t.skip}
                      </span>
                    )}
                  </div>
                  <label className="ds__toggle label">
                    <input
                      type="checkbox"
                      checked={b.label}
                      onChange={(e) => {
                        const on = e.target.checked;
                        setBoxes((all) =>
                          all.map((x) =>
                            x.name === b.name
                              ? { ...x, label: on, labelType: x.labelType ?? KNOWN[x.internal] ?? "unknown", alias: x.alias ?? x.name }
                              : x,
                          ),
                        );
                        setCursor(-1);
                      }}
                    />
                    {t.toggle}
                  </label>
                  {i < cursor && <p className="ds__why">{why(b)}</p>}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="ds__result" aria-live="polite">
          <span className="label label--dim">{t.result}</span>
          {found.length === 0 && <p className="label label--dim">{t.none}</p>}
          <ul>
            {found.map(({ b, v }) => (
              <li key={b.name} className="ds__found">
                <span className={`ds__dot ds__dot--${v.kind}`} aria-hidden="true" />
                <div>
                  <strong>{v.kind === "label" ? b.alias : b.name}</strong>
                  <span className="label label--dim">
                    {v.type} · localhost:{b.host}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          {done && <p className="label label--dim ds__summary">{`${found.length}/${boxes.length}`}</p>}
        </div>
      </div>
    </div>
  );
}
