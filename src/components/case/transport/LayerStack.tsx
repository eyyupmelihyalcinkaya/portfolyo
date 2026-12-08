"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { haversine } from "./VehicleMap";

/*
 * One query through the Clean Architecture layers. MediatR runs the FluentValidation
 * pipeline behaviour before the handler, so a bad coordinate never reaches the database.
 * The validation rules and messages are the project's own.
 */
const STOPS: [string, number, number][] = [
  ["Rami", 41.0466, 28.9155],
  ["Uluyol-Bereç", 41.0541, 28.9103],
  ["Bosna Çukurçeşme", 41.0618, 28.9021],
  ["Ali Fuat Başgil", 41.0686, 28.8955],
  ["Karadeniz", 41.0753, 28.8822],
  ["Metris", 41.0802, 28.8756],
];

type Layer = { key: string; name: { tr: string; en: string }; parts: string };
const LAYERS: Layer[] = [
  { key: "web", name: { tr: "Sunum", en: "Presentation" }, parts: "StopsController" },
  { key: "app", name: { tr: "Uygulama", en: "Application" }, parts: "MediatR · FluentValidationBehavior · GetNearbyStopsHandler" },
  { key: "infra", name: { tr: "Altyapı", en: "Infrastructure" }, parts: "StopRepository · EF Core" },
  { key: "domain", name: { tr: "Domain", en: "Domain" }, parts: "Stop (Id, Name, Latitude, Longitude)" },
  { key: "db", name: { tr: "Veritabanı", en: "Database" }, parts: "PostgreSQL" },
];

function validate(lat: string, lon: string) {
  const errors: string[] = [];
  const la = Number(lat);
  const lo = Number(lon);
  if (lat.trim() === "" || la === 0) errors.push("Latitude cannot be empty.");
  else if (Number.isNaN(la) || la < -90 || la > 90) errors.push("Latitude must be between -90 and 90 degrees.");
  if (lon.trim() === "" || lo === 0) errors.push("Longitude cannot be empty.");
  else if (Number.isNaN(lo) || lo < -180 || lo > 180) errors.push("Longitude must be between -180 and 180 degrees.");
  return errors;
}

export function LayerStack() {
  const { locale } = useI18n();
  const [lat, setLat] = useState("41.066");
  const [lon, setLon] = useState("28.890");
  const [path, setPath] = useState<number[]>([]); // layer indexes visited, in order
  const [shown, setShown] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);

  const send = () => {
    const errs = validate(lat, lon);
    setErrors(errs);
    // down to the application layer; if valid, on to the database and back up
    setPath(errs.length ? [0, 1, 0] : [0, 1, 2, 3, 4, 3, 2, 1, 0]);
    setShown(0);
  };

  useEffect(() => {
    if (shown >= path.length) return;
    const id = setTimeout(() => setShown((s) => s + 1), 420);
    return () => clearTimeout(id);
  }, [shown, path.length]);

  const done = path.length > 0 && shown >= path.length;
  const cur = path[shown - 1];
  const goingUp = shown > 1 && path[shown - 1] < path[shown - 2];
  const result = STOPS.map(([n, la, lo]) => ({ n, d: haversine(Number(lat), Number(lon), la, lo) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3);

  const t = {
    tr: {
      q: "Sorgu: yakındaki duraklar",
      send: "Sorguyu gönder",
      bad: "Geçersiz koordinat dene",
      notes: {
        web: "İstek bir query nesnesine çevrilip MediatR'a verilir. Controller iş kuralı bilmez.",
        app: "Önce doğrulama davranışı çalışır, sonra handler tüm durakları alıp her birine haversine mesafesini hesaplar ve sıralar.",
        infra: "Repository EF Core ile durakları okur. Üst katmanlar yalnızca arayüzü bilir.",
        domain: "Stop varlığı hiçbir katmana bağımlı değildir; bağımlılık hep içe doğrudur.",
        db: "Durak tablosu.",
      } as Record<string, string>,
      stop: "Doğrulama burada durdurdu: 400 Bad Request",
      ok: "200 OK",
    },
    en: {
      q: "Query: nearby stops",
      send: "Send the query",
      bad: "Try an invalid coordinate",
      notes: {
        web: "The request becomes a query object handed to MediatR. The controller knows no business rules.",
        app: "Validation runs first; then the handler loads the stops, computes the haversine distance to each and sorts them.",
        infra: "The repository reads stops through EF Core. Upper layers only know its interface.",
        domain: "The Stop entity depends on no other layer; dependencies always point inwards.",
        db: "The stops table.",
      } as Record<string, string>,
      stop: "Stopped by validation: 400 Bad Request",
      ok: "200 OK",
    },
  }[locale];

  return (
    <div className="ls">
      <div className="ls__form">
        <span className="label label--dim">{t.q}</span>
        <label>
          lat
          <input value={lat} onChange={(e) => setLat(e.target.value)} inputMode="decimal" />
        </label>
        <label>
          lon
          <input value={lon} onChange={(e) => setLon(e.target.value)} inputMode="decimal" />
        </label>
        <button className="qs__btn qs__btn--on" onClick={send}>
          {t.send}
        </button>
        <button
          className="tool"
          onClick={() => {
            setLat("120");
            setLon("");
          }}
        >
          {t.bad}
        </button>
      </div>

      <ol className="ls__stack">
        {LAYERS.map((l, i) => {
          const visited = path.slice(0, shown).includes(i);
          const active = cur === i && !done;
          const blocked = done && errors.length > 0 && i === 1;
          return (
            <li
              key={l.key}
              className={`ls__layer ls__layer--${l.key} ${visited ? "ls__layer--seen" : ""} ${active ? "ls__layer--now" : ""} ${
                blocked ? "ls__layer--blocked" : ""
              }`}
              style={{ marginInline: `${i * 18}px` }}
            >
              <div className="ls__head">
                <strong>{l.name[locale]}</strong>
                <code>{l.parts}</code>
              </div>
              {(active || (done && i === 1)) && <p>{t.notes[l.key]}</p>}
              {active && <span className={`ls__packet ${goingUp ? "ls__packet--up" : ""}`} aria-hidden="true" />}
            </li>
          );
        })}
      </ol>

      {done && (
        <div className="ls__result" aria-live="polite">
          {errors.length ? (
            <>
              <p className="gw__status">{t.stop}</p>
              <ul>
                {errors.map((e) => (
                  <li key={e} className="label">
                    {e}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <p className="gw__status gw__status--ok">{t.ok}</p>
              <ul>
                {result.map((r) => (
                  <li key={r.n} className="label">
                    {r.n} · {r.d.toFixed(2)} km
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/** Role × menu permissions (read / create / update / delete) and the menu a user ends up seeing. */
const MENUS = [
  { tr: "Duraklar", en: "Stops" },
  { tr: "Rotalar", en: "Routes" },
  { tr: "Seferler", en: "Trips" },
  { tr: "Kartlar", en: "Cards" },
  { tr: "Kullanıcılar", en: "Users" },
];
type Perm = [boolean, boolean, boolean, boolean];
const DEFAULTS: Record<string, Perm[]> = {
  Admin: MENUS.map(() => [true, true, true, true] as Perm),
  Operator: [
    [true, true, true, false],
    [true, true, true, false],
    [true, true, true, true],
    [true, false, false, false],
    [false, false, false, false],
  ],
  Passenger: [
    [true, false, false, false],
    [true, false, false, false],
    [true, false, false, false],
    [true, false, true, false],
    [false, false, false, false],
  ],
};

export function RbacMatrix() {
  const { locale } = useI18n();
  const [role, setRole] = useState("Operator");
  const [perms, setPerms] = useState(DEFAULTS);
  const p = perms[role];
  const cols = locale === "tr" ? ["Okuma", "Ekleme", "Güncelleme", "Silme"] : ["Read", "Create", "Update", "Delete"];
  const actions = locale === "tr" ? ["Ekle", "Düzenle", "Sil"] : ["Add", "Edit", "Delete"];
  const t = {
    tr: { role: "Rol", menu: "Menü", preview: "Bu rolle giriş yapan kullanıcının gördüğü", none: "Hiçbir menüye erişimi yok.", note: "Roller ve izinler temsili; yapı projedekiyle aynı: rol başına, menü başına dört bayrak." },
    en: { role: "Role", menu: "Menu", preview: "What a user with this role sees", none: "No menu access.", note: "Roles and permissions are illustrative; the shape is the project's: four flags per role, per menu." },
  }[locale];

  return (
    <div className="rb">
      <div className="rp__scenarios" role="group" aria-label={t.role}>
        {Object.keys(perms).map((r) => (
          <button key={r} className={`filter ${role === r ? "filter--on" : ""}`} aria-pressed={role === r} onClick={() => setRole(r)}>
            <span className="filter__dot" aria-hidden="true" />
            {r}
          </button>
        ))}
      </div>
      <div className="rb__grid">
        <div className="qt__scroll">
        <table className="rb__table">
          <thead>
            <tr>
              <th className="label label--dim">{t.menu}</th>
              {cols.map((c) => (
                <th key={c} className="label label--dim">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MENUS.map((m, i) => (
              <tr key={m.en}>
                <td>{m[locale]}</td>
                {p[i].map((on, j) => (
                  <td key={j}>
                    <input
                      type="checkbox"
                      aria-label={`${m[locale]} ${cols[j]}`}
                      checked={on}
                      onChange={(e) =>
                        setPerms((all) => ({
                          ...all,
                          [role]: all[role].map((row, ri) =>
                            ri === i ? (row.map((v, ci) => (ci === j ? e.target.checked : v)) as Perm) : row,
                          ),
                        }))
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        </div>

        <div className="rb__preview">
          <span className="label label--dim">{t.preview}</span>
          <ul>
            {MENUS.map((m, i) =>
              p[i][0] ? (
                <li key={m.en}>
                  <span>{m[locale]}</span>
                  <span className="rb__actions">
                    {actions.map((a, k) => (
                      <button key={a} className="rb__act" disabled={!p[i][k + 1]} tabIndex={-1}>
                        {a}
                      </button>
                    ))}
                  </span>
                </li>
              ) : null,
            )}
            {!p.some((r) => r[0]) && <li className="label label--dim">{t.none}</li>}
          </ul>
        </div>
      </div>
      <p className="label label--dim sk__note">{t.note}</p>
    </div>
  );
}
