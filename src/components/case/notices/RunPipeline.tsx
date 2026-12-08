"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";

/*
 * One scheduled run, step by step. Most lines mirror the bot's own log messages.
 * The order and the early exits follow project.py: nothing new → stop;
 * database write fails → no email is sent.
 */
type Scenario = "new" | "none" | "down" | "dbfail";
type Step = { node: number; ok: boolean; log: string };

const NODES = {
  tr: ["Zamanlayıcı", "Liste sayfası", "Detay sayfaları", "Yeni mi?", "Veritabanı", "E-posta"],
  en: ["Scheduler", "List page", "Detail pages", "New?", "Database", "Email"],
};

function plan(s: Scenario, tr: boolean): Step[] {
  const L = (a: string, b: string) => (tr ? a : b);
  const start: Step = { node: 0, ok: true, log: L("İşlem başlatıldı...", "Run started...") };
  if (s === "down") {
    return [
      start,
      { node: 1, ok: false, log: L("Bağlantı kurulamadı, artan beklemeyle tekrar deneniyor (1/3)", "Connection failed, retrying with a growing delay (1/3)") },
      { node: 1, ok: false, log: L("Bağlantı kurulamadı, artan beklemeyle tekrar deneniyor (2/3)", "Connection failed, retrying with a growing delay (2/3)") },
      { node: 1, ok: false, log: L("Bağlantı kurulamadı, artan beklemeyle tekrar deneniyor (3/3)", "Connection failed, retrying with a growing delay (3/3)") },
      { node: 1, ok: false, log: L("Scraping ağı hatası. Siteden güncel liste alınamadı veya liste boş.", "Scraping network error. Couldn't get the current list, or it was empty.") },
    ];
  }
  const scraped: Step[] = [
    start,
    { node: 1, ok: true, log: L("Tablodaki 12 satır okundu.", "Read 12 rows from the table.") },
    { node: 2, ok: true, log: L("Her satırın detay sayfasından baba adı, iletişim ve anons metni alındı.", "Father's name, contact and announcement text taken from each row's detail page.") },
    { node: 2, ok: true, log: L("Siteden 12 kayıt başarıyla çekildi.", "12 records scraped successfully.") },
  ];
  if (s === "none") {
    return [...scraped, { node: 3, ok: true, log: L("Yeni kayıt yok, veritabanı güncel.", "No new records; the database is up to date.") }];
  }
  const found: Step = { node: 3, ok: true, log: L("2 yeni kayıt bulundu. Veritabanına ekleniyor...", "2 new records found. Adding to the database...") };
  if (s === "dbfail") {
    return [
      ...scraped,
      found,
      { node: 4, ok: false, log: L("Kayıtlar veritabanına eklenirken sorun oluştu. E-posta gönderilmedi.", "Writing the records failed. No email was sent.") },
    ];
  }
  return [
    ...scraped,
    found,
    { node: 4, ok: true, log: L("2 yeni kayıt veritabanına başarıyla eklendi.", "2 new records inserted.") },
    { node: 5, ok: true, log: L("E-posta her alıcıya ayrı ayrı gönderildi.", "Email sent to each recipient separately.") },
  ];
}

export function RunPipeline() {
  const { locale } = useI18n();
  const [scenario, setScenario] = useState<Scenario>("new");
  const [steps, setSteps] = useState<Step[]>([]);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (shown >= steps.length) return;
    const id = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 100 : 700);
    return () => clearTimeout(id);
  }, [shown, steps.length]);

  const run = (s: Scenario) => {
    setScenario(s);
    setSteps(plan(s, locale === "tr"));
    setShown(0);
  };

  const t = {
    tr: {
      scen: { new: "Yeni ilan var", none: "Yeni ilan yok", down: "Site erişilemiyor", dbfail: "Veritabanı yazılamadı" },
      log: "Çalışma akışı",
      empty: "Bir senaryo seç.",
    },
    en: {
      scen: { new: "New notices", none: "Nothing new", down: "Site unreachable", dbfail: "Database write fails" },
      log: "Run trace",
      empty: "Pick a scenario.",
    },
  }[locale];

  const visible = steps.slice(0, shown);
  const reached = new Map<number, boolean>();
  visible.forEach((s) => reached.set(s.node, s.ok));
  const cur = visible[visible.length - 1];
  const nodes = NODES[locale];

  return (
    <div className="np">
      <div className="rp__scenarios" role="group">
        {(Object.keys(t.scen) as Scenario[]).map((s) => (
          <button key={s} className={`filter ${scenario === s && steps.length ? "filter--on" : ""}`} onClick={() => run(s)}>
            <span className="filter__dot" aria-hidden="true" />
            {t.scen[s]}
          </button>
        ))}
      </div>

      <ol className="np__nodes">
        {nodes.map((n, i) => {
          const state = !reached.has(i) ? "idle" : reached.get(i) ? "ok" : "fail";
          return (
            <li key={n} className={`np__node np__node--${state} ${cur?.node === i ? "np__node--now" : ""}`}>
              <span className="np__dot" aria-hidden="true" />
              {n}
            </li>
          );
        })}
      </ol>

      <div className="np__log" aria-live="polite">
        <span className="label label--dim">{t.log}</span>
        <ol>
          {visible.length === 0 && <li className="label label--dim">{t.empty}</li>}
          {visible.map((s, i) => (
            <li key={i} className={`label ${s.ok ? "" : "np__err"}`}>
              <span className="label--dim">{s.ok ? "INFO " : "ERROR"}</span> {s.log}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** The workflow's cron expression, field by field, with the next runs in Türkiye time. */
export function CronPanel() {
  const { locale } = useI18n();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  const fields =
    locale === "tr"
      ? [
          ["0", "dakika", "her saatin 0. dakikası"],
          ["*", "saat", "her saat"],
          ["*", "ayın günü", "her gün"],
          ["*", "ay", "her ay"],
          ["*", "haftanın günü", "her gün"],
        ]
      : [
          ["0", "minute", "minute 0 of the hour"],
          ["*", "hour", "every hour"],
          ["*", "day of month", "every day"],
          ["*", "month", "every month"],
          ["*", "day of week", "every day"],
        ];

  const next: Date[] = [];
  if (now) {
    const d = new Date(now);
    d.setUTCMinutes(0, 0, 0);
    for (let i = 0; i < 4; i++) {
      d.setUTCHours(d.getUTCHours() + 1);
      next.push(new Date(d));
    }
  }
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" }).format(d);

  const t = {
    tr: { next: "Sıradaki çalışmalar (Türkiye saati)", note: "GitHub Actions saatleri UTC'ye göre yorumlar; Türkiye UTC+3 olduğu için her saat başı yine her saat başına denk gelir. Yoğun zamanlarda çalışmalar birkaç dakika gecikebilir." },
    en: { next: "Next runs (Türkiye time)", note: "GitHub Actions reads cron in UTC; Türkiye is UTC+3, so the top of every hour still lands on the top of every hour. Runs can start a few minutes late when GitHub is busy." },
  }[locale];

  return (
    <div className="cr">
      <div className="cr__expr" aria-label="cron 0 * * * *">
        {fields.map(([v, name, mean], i) => (
          <div key={i} className="cr__field">
            <code>{v}</code>
            <span className="label">{name}</span>
            <span className="label label--dim">{mean}</span>
          </div>
        ))}
      </div>
      <div className="cr__next">
        <span className="label label--dim">{t.next}</span>
        <ol>
          {next.map((d) => (
            <li key={d.toISOString()}>{fmt(d)}</li>
          ))}
        </ol>
      </div>
      <p className="label label--dim sk__note">{t.note}</p>
    </div>
  );
}
