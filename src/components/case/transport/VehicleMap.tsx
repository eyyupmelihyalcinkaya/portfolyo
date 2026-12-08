"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

/*
 * Stations of Istanbul's T4 tram line (public open data, bundled with the project).
 * The maths is the same as the project's GPS service and nearby-stops query:
 * haversine distance, initial bearing, and the destination point along a great circle.
 */
const STATIONS: [string, number, number][] = [
  ["Fetihkapı", 41.0218, 28.9253],
  ["Edirnekapı", 41.0314, 28.934],
  ["Demirkapı", 41.037, 28.9234],
  ["Topçular", 41.0416, 28.9195],
  ["Rami", 41.0466, 28.9155],
  ["Uluyol-Bereç", 41.0541, 28.9103],
  ["Bosna Çukurçeşme", 41.0618, 28.9021],
  ["Ali Fuat Başgil", 41.0686, 28.8955],
  ["Karadeniz", 41.0753, 28.8822],
  ["Metris", 41.0802, 28.8756],
  ["50. Yıl", 41.0879, 28.8668],
  ["Yenimahalle", 41.0998, 28.863],
  ["Cebeci", 41.112, 28.8578],
  ["Habibler", 41.1225, 28.8438],
];

const R = 6371;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function bearing(lat1: number, lon1: number, lat2: number, lon2: number) {
  const y = Math.sin(rad(lon2 - lon1)) * Math.cos(rad(lat2));
  const x = Math.cos(rad(lat1)) * Math.sin(rad(lat2)) - Math.sin(rad(lat1)) * Math.cos(rad(lat2)) * Math.cos(rad(lon2 - lon1));
  return (deg(Math.atan2(y, x)) + 360) % 360;
}
function destination(lat: number, lon: number, brg: number, km: number): [number, number] {
  const d = km / R;
  const b = rad(brg);
  const la = Math.asin(Math.sin(rad(lat)) * Math.cos(d) + Math.cos(rad(lat)) * Math.sin(d) * Math.cos(b));
  const lo = rad(lon) + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(rad(lat)), Math.cos(d) - Math.sin(rad(lat)) * Math.sin(la));
  return [deg(la), deg(lo)];
}

// equirectangular projection into the SVG
const LAT0 = 41.072;
const K = Math.cos(rad(LAT0));
const MIN_LON = 28.835;
const MAX_LAT = 41.13;
const SCALE = 4700;
const px = (lat: number, lon: number): [number, number] => [40 + (lon - MIN_LON) * K * SCALE, 30 + (MAX_LAT - lat) * SCALE];
const unpx = (x: number, y: number): [number, number] => [MAX_LAT - (y - 30) / SCALE, MIN_LON + (x - 40) / (K * SCALE)];

type Vehicle = { id: number; lat: number; lon: number; next: number; dir: 1 | -1; speed: number; base: number; heading: number; dwell: number };

const SIM_SECONDS_PER_TICK = 20; // time-lapse: each frame advances 20 s of simulated time
const TICK_MS = 250;

export function VehicleMap() {
  const { locale } = useI18n();
  const [running, setRunning] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => [
    { id: 1, lat: STATIONS[0][1], lon: STATIONS[0][2], next: 1, dir: 1, speed: 0, base: 32, heading: 0, dwell: 0 },
    { id: 2, lat: STATIONS[9][1], lon: STATIONS[9][2], next: 8, dir: -1, speed: 0, base: 38, heading: 0, dwell: 0 },
  ]);
  const [selected, setSelected] = useState(1);
  const [probe, setProbe] = useState<[number, number] | null>([41.066, 28.884]);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setVehicles((vs) =>
        vs.map((v) => {
          if (v.dwell > 0) return { ...v, dwell: v.dwell - 1, speed: 0 };
          const [, tLat, tLon] = STATIONS[v.next];
          const remaining = haversine(v.lat, v.lon, tLat, tLon);
          const speed = v.base + Math.round((Math.random() - 0.5) * 16); // base ± random, km/h
          const step = (speed / 3600) * SIM_SECONDS_PER_TICK;
          if (step >= remaining) {
            // arrived: snap to the stop and wait there
            let dir = v.dir;
            let next = v.next + dir;
            if (next < 0 || next >= STATIONS.length) {
              dir = (dir * -1) as 1 | -1;
              next = v.next + dir;
            }
            return { ...v, lat: tLat, lon: tLon, next, dir, speed: 0, dwell: 4 };
          }
          const h = bearing(v.lat, v.lon, tLat, tLon);
          const [lat, lon] = destination(v.lat, v.lon, h, step);
          return { ...v, lat, lon, heading: h, speed };
        }),
      );
    }, TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  const sel = vehicles.find((v) => v.id === selected) ?? vehicles[0];
  const [, nLat, nLon] = STATIONS[sel.next];
  const toNext = haversine(sel.lat, sel.lon, nLat, nLon);
  const eta = sel.speed > 0 ? Math.max(1, Math.round((toNext / sel.speed) * 60)) : null;

  const nearby = useMemo(() => {
    if (!probe) return [];
    return STATIONS.map(([name, lat, lon]) => ({ name, lat, lon, d: haversine(probe[0], probe[1], lat, lon) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
  }, [probe]);

  const onClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const el = svg.current;
    if (!el || (e.target as Element).closest(".vm__vehicle")) return;
    const pt = el.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(el.getScreenCTM()?.inverse());
    setProbe(unpx(p.x, p.y));
  };

  const t = {
    tr: {
      play: running ? "Durdur" : "Simülasyonu başlat",
      add: "Araç ekle",
      hint: "Haritada bir yere tıkla: en yakın üç durak haversine ile hesaplanır.",
      vehicle: "Araç",
      speed: "Hız",
      heading: "Yön (bearing)",
      next: "Sıradaki durak",
      dist: "Durağa uzaklık",
      eta: "Tahmini varış",
      atStop: "durakta bekliyor",
      stopped: "duruyor",
      min: "dk",
      nearby: "Tıkladığın noktaya en yakın duraklar",
      lapse: "Hızlandırılmış: her kare 20 saniyelik simülasyon.",
    },
    en: {
      play: running ? "Pause" : "Start the simulation",
      add: "Add a vehicle",
      hint: "Click anywhere on the map: the three nearest stops are found with haversine.",
      vehicle: "Vehicle",
      speed: "Speed",
      heading: "Heading (bearing)",
      next: "Next stop",
      dist: "Distance to stop",
      eta: "Estimated arrival",
      atStop: "waiting at the stop",
      stopped: "stopped",
      min: "min",
      nearby: "Stops nearest to where you clicked",
      lapse: "Time-lapse: each frame is 20 seconds of simulation.",
    },
  }[locale];

  const line = STATIONS.map(([, lat, lon]) => px(lat, lon).join(",")).join(" ");
  const probePx = probe ? px(probe[0], probe[1]) : null;

  return (
    <div className="vm">
      <div className="sk__buttons">
        <button className="qs__btn qs__btn--on" onClick={() => setRunning((r) => !r)}>
          {t.play}
        </button>
        <button
          className="qs__btn"
          disabled={vehicles.length >= 4}
          onClick={() =>
            setVehicles((vs) => {
              const i = Math.floor(Math.random() * (STATIONS.length - 1));
              return [
                ...vs,
                { id: vs.length + 1, lat: STATIONS[i][1], lon: STATIONS[i][2], next: i + 1, dir: 1, speed: 0, base: 25 + Math.round(Math.random() * 20), heading: 0, dwell: 0 },
              ];
            })
          }
        >
          {t.add}
        </button>
        <span className="label label--dim">{t.hint}</span>
      </div>

      <div className="vm__grid">
        <svg ref={svg} className="vm__svg" viewBox="0 0 520 560" onClick={onClick} role="img" aria-label="T4">
          <polyline points={line} className="vm__line" />
          {STATIONS.map(([name, lat, lon], i) => {
            const [x, y] = px(lat, lon);
            const near = nearby.some((n) => n.name === name);
            return (
              <g key={name} className={`vm__stop ${near ? "vm__stop--near" : ""} ${i === sel.next ? "vm__stop--next" : ""}`}>
                <circle cx={x} cy={y} r="6" />
                <text x={x + 12} y={y + 4}>
                  {name}
                </text>
              </g>
            );
          })}
          {probePx &&
            nearby.map((n) => {
              const [x, y] = px(n.lat, n.lon);
              return <line key={n.name} x1={probePx[0]} y1={probePx[1]} x2={x} y2={y} className="vm__ray" />;
            })}
          {probePx && <circle cx={probePx[0]} cy={probePx[1]} r="7" className="vm__probe" />}
          {vehicles.map((v) => {
            const [x, y] = px(v.lat, v.lon);
            return (
              <g
                key={v.id}
                className={`vm__vehicle ${v.id === sel.id ? "vm__vehicle--sel" : ""}`}
                transform={`translate(${x} ${y})`}
                onClick={() => setSelected(v.id)}
              >
                <circle r="13" />
                <path d="M 0 -9 L 5 4 L 0 1 L -5 4 Z" transform={`rotate(${v.heading})`} />
              </g>
            );
          })}
        </svg>

        <div className="vm__side">
          <div className="vm__panel" aria-live="polite">
            <div className="vm__tabs">
              {vehicles.map((v) => (
                <button key={v.id} className={`tool ${v.id === sel.id ? "tool__on" : ""}`} onClick={() => setSelected(v.id)}>
                  {t.vehicle} {v.id}
                </button>
              ))}
            </div>
            <dl>
              <div>
                <dt className="label label--dim">{t.speed}</dt>
                <dd>{sel.dwell > 0 ? t.atStop : sel.speed ? `${sel.speed} km/h` : t.stopped}</dd>
              </div>
              <div>
                <dt className="label label--dim">{t.heading}</dt>
                <dd>
                  <span className="vm__compass" style={{ transform: `rotate(${sel.heading}deg)` }} aria-hidden="true">
                    ↑
                  </span>
                  {Math.round(sel.heading)}°
                </dd>
              </div>
              <div>
                <dt className="label label--dim">{t.next}</dt>
                <dd>{STATIONS[sel.next][0]}</dd>
              </div>
              <div>
                <dt className="label label--dim">{t.dist}</dt>
                <dd>{toNext.toFixed(2)} km</dd>
              </div>
              <div>
                <dt className="label label--dim">{t.eta}</dt>
                <dd>{eta ? `${eta} ${t.min}` : "—"}</dd>
              </div>
            </dl>
          </div>

          <div className="vm__near">
            <span className="label label--dim">{t.nearby}</span>
            <ol>
              {nearby.map((n) => (
                <li key={n.name}>
                  <span>{n.name}</span>
                  <span className="label">{n.d.toFixed(2)} km</span>
                </li>
              ))}
            </ol>
          </div>
          <p className="label label--dim">{t.lapse}</p>
        </div>
      </div>
    </div>
  );
}
