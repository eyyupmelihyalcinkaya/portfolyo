"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

/*
 * The gateway's checks, in the order the code runs them:
 * rate limit → maintenance mode → route match (path template → regex) → service active →
 * API key (only for routes marked as protected) → forward to the service with a request ID.
 * Routes, quota and window here are illustrative.
 */
type Route = { template: string; service: string; methods: string[]; auth: boolean };
const ROUTES: Route[] = [
  { template: "/stops/{id}", service: "Main API", methods: ["GET"], auth: false },
  { template: "/stops", service: "Main API", methods: ["POST"], auth: true },
  { template: "/payments", service: "Payment", methods: ["POST"], auth: true },
  { template: "/vehicles/{routeId}", service: "GPS", methods: ["GET"], auth: false },
];
const SAMPLES = [
  { method: "GET", path: "/stops/42" },
  { method: "POST", path: "/payments" },
  { method: "GET", path: "/vehicles/7" },
  { method: "DELETE", path: "/stops/42" },
  { method: "GET", path: "/tickets" },
];
const QUOTA = 6; // illustrative fixed window
const WINDOW_MS = 10000;

const toRegex = (t: string) => new RegExp("^" + t.replace(/{([a-zA-Z0-9_]+)}/g, "(?<$1>[^/]+)") + "/?$", "i");

type Stage = { key: string; ok: boolean; detail: string };

export function GatewayPipeline() {
  const { locale } = useI18n();
  const [sample, setSample] = useState(0);
  const [withKey, setWithKey] = useState(true);
  const [maintenance, setMaintenance] = useState(false);
  const [paymentDown, setPaymentDown] = useState(false);
  const [stages, setStages] = useState<Stage[]>([]);
  const [shown, setShown] = useState(0);
  const [used, setUsed] = useState(0);
  const windowStart = useRef(0);
  const usedRef = useRef(0);
  const reqNo = useRef(1);

  const t = {
    tr: {
      req: "İstek",
      key: "API anahtarı ekle",
      maint: "Bakım modu",
      down: "Ödeme servisi pasif",
      send: "Gönder",
      burst: "Art arda 8 istek",
      quota: (u: number) => `Bu pencerede ${u}/${QUOTA} istek kullanıldı (temsili kota)`,
      routes: "Gateway'in bildiği yollar",
      protected: "anahtar ister",
      open: "herkese açık",
      names: {
        rate: "Hız sınırı",
        maint: "Bakım modu",
        match: "Yol eşleşmesi",
        active: "Servis aktif mi",
        auth: "API anahtarı",
        proxy: "Servise yönlendir",
      } as Record<string, string>,
      d: {
        rateOk: (u: number) => `${u}. istek, kota dolmadı.`,
        rateNo: "Sabit pencerede kota doldu.",
        maintOk: "Kapalı.",
        maintNo: "Açık: hiçbir istek servise gitmez.",
        matchOk: (tpl: string, params: string) => `${tpl} şablonu eşleşti${params}.`,
        matchNo: "Bu yol ve metot için tanımlı bir rota yok.",
        activeOk: (s: string) => `${s} çalışıyor.`,
        activeNo: (s: string) => `${s} pasif olarak işaretli.`,
        authSkip: "Bu rota herkese açık, anahtar aranmaz.",
        authOk: "Anahtar doğru.",
        authNo: "Başlıkta anahtar yok ya da yanlış.",
        proxy: (s: string, id: string) => `${s} servisine iletildi. İstek kimliği: ${id}`,
      },
    },
    en: {
      req: "Request",
      key: "Attach API key",
      maint: "Maintenance mode",
      down: "Payment service inactive",
      send: "Send",
      burst: "8 requests in a row",
      quota: (u: number) => `${u}/${QUOTA} requests used in this window (illustrative quota)`,
      routes: "Routes the gateway knows",
      protected: "needs key",
      open: "public",
      names: {
        rate: "Rate limit",
        maint: "Maintenance mode",
        match: "Route match",
        active: "Service active",
        auth: "API key",
        proxy: "Forward to service",
      } as Record<string, string>,
      d: {
        rateOk: (u: number) => `Request ${u}, quota not reached.`,
        rateNo: "Quota used up for this fixed window.",
        maintOk: "Off.",
        maintNo: "On: no request reaches a service.",
        matchOk: (tpl: string, params: string) => `Matched the ${tpl} template${params}.`,
        matchNo: "No route is defined for this path and method.",
        activeOk: (s: string) => `${s} is up.`,
        activeNo: (s: string) => `${s} is marked inactive.`,
        authSkip: "This route is public; no key is checked.",
        authOk: "Key is valid.",
        authNo: "Key missing from the header or wrong.",
        proxy: (s: string, id: string) => `Forwarded to ${s}. Request ID: ${id}`,
      },
    },
  }[locale];

  const STATUS: Record<string, string> = {
    rate: "429 Too Many Requests",
    maint: "503 Service Unavailable",
    match: "404 Not Found",
    active: "503 Service Unavailable",
    auth: "401 Unauthorized",
  };

  const run = (idx = sample) => {
    const now = Date.now();
    if (now - windowStart.current > WINDOW_MS) {
      windowStart.current = now;
      usedRef.current = 0;
    }
    const count = ++usedRef.current;
    setUsed(count);
    const { method, path } = SAMPLES[idx];
    const out: Stage[] = [];
    const push = (key: string, ok: boolean, detail: string) => {
      out.push({ key, ok, detail });
      return ok;
    };

    const go =
      push("rate", count <= QUOTA, count <= QUOTA ? t.d.rateOk(count) : t.d.rateNo) &&
      push("maint", !maintenance, maintenance ? t.d.maintNo : t.d.maintOk);
    let route: Route | undefined;
    let params = "";
    if (go) {
      for (const r of ROUTES) {
        const m = toRegex(r.template).exec(path);
        if (m && r.methods.includes(method)) {
          route = r;
          const g = m.groups ?? {};
          params = Object.keys(g).length ? ` (${Object.entries(g).map(([k, v]) => `${k} = ${v}`).join(", ")})` : "";
          break;
        }
      }
      if (push("match", !!route, route ? t.d.matchOk(route.template, params) : t.d.matchNo) && route) {
        const active = !(route.service === "Payment" && paymentDown);
        if (push("active", active, active ? t.d.activeOk(route.service) : t.d.activeNo(route.service))) {
          const authOk = !route.auth || withKey;
          if (push("auth", authOk, !route.auth ? t.d.authSkip : withKey ? t.d.authOk : t.d.authNo)) {
            push("proxy", true, t.d.proxy(route.service, `req-${String(reqNo.current++).padStart(4, "0")}`));
          }
        }
      }
    }
    setStages(out);
    setShown(0);
  };

  useEffect(() => {
    if (shown >= stages.length) return;
    const id = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 80 : 380);
    return () => clearTimeout(id);
  }, [shown, stages.length]);

  const burst = () => {
    let i = 0;
    const fire = () => {
      run();
      if (++i < 8) setTimeout(fire, 160);
    };
    fire();
  };

  const last = stages[stages.length - 1];
  const finished = shown >= stages.length && stages.length > 0;
  const status = last ? (last.key === "proxy" ? "200 OK" : STATUS[last.key]) : "";

  return (
    <div className="gw">
      <div className="gw__controls">
        <label className="gw__select">
          <span className="label label--dim">{t.req}</span>
          <select value={sample} onChange={(e) => setSample(+e.target.value)}>
            {SAMPLES.map((s, i) => (
              <option key={i} value={i}>
                {s.method} {s.path}
              </option>
            ))}
          </select>
        </label>
        <label className="ds__toggle label">
          <input type="checkbox" checked={withKey} onChange={(e) => setWithKey(e.target.checked)} />
          {t.key}
        </label>
        <label className="ds__toggle label">
          <input type="checkbox" checked={maintenance} onChange={(e) => setMaintenance(e.target.checked)} />
          {t.maint}
        </label>
        <label className="ds__toggle label">
          <input type="checkbox" checked={paymentDown} onChange={(e) => setPaymentDown(e.target.checked)} />
          {t.down}
        </label>
        <button className="qs__btn qs__btn--on" onClick={() => run()}>
          {t.send}
        </button>
        <button className="qs__btn" onClick={burst}>
          {t.burst}
        </button>
      </div>
      <p className="label label--dim gw__quota">{t.quota(Math.min(used, 99))}</p>

      <ol className="gw__stages" aria-live="polite">
        {["rate", "maint", "match", "active", "auth", "proxy"].map((key, i) => {
          const st = stages[i];
          const visible = st && i < shown;
          const state = !visible ? (stages.length && i >= stages.length && finished ? "skip" : "idle") : st.ok ? "ok" : "fail";
          return (
            <li key={key} className={`gw__stage gw__stage--${state}`}>
              <span className="gw__node" aria-hidden="true" />
              <div>
                <strong>{t.names[key]}</strong>
                {visible && <p>{st.detail}</p>}
              </div>
            </li>
          );
        })}
      </ol>
      {finished && (
        <p className={`gw__status ${last.key === "proxy" ? "gw__status--ok" : ""}`} key={stages.map((s) => s.detail).join()}>
          {status}
        </p>
      )}

      <details className="gw__routes">
        <summary className="label label--dim">{t.routes}</summary>
        <ul>
          {ROUTES.map((r) => (
            <li key={r.template + r.methods[0]} className="label">
              <span>{r.methods.join(",")}</span> {r.template} → {r.service}{" "}
              <em className="label--dim">({r.auth ? t.protected : t.open})</em>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
