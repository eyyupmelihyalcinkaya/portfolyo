"use client";

import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";

type Cvd = "protanopia" | "deuteranopia" | "tritanopia";
type M3 = [number, number, number][];

// Machado et al. 2009, severity 1.0 (RGB → simulated RGB), as used by the project
const MACHADO: Record<Cvd, M3> = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};
// Error-transfer matrices: move the information a viewer loses into channels they still see
const SHIFT: Record<Cvd, M3> = {
  protanopia: [
    [0, 0, 0],
    [0.7, 1, 0],
    [0.7, 0, 1],
  ],
  deuteranopia: [
    [1, 0, 0],
    [0.7, 0, 0],
    [0, 0.7, 1],
  ],
  tritanopia: [
    [1, 0, 0.7],
    [0, 1, 0.7],
    [0, 0, 0],
  ],
};

type RGB = [number, number, number];
const clip = (v: number) => Math.min(1, Math.max(0, v));
const mul = (m: M3, c: RGB): RGB => [0, 1, 2].map((i) => m[i][0] * c[0] + m[i][1] * c[1] + m[i][2] * c[2]) as RGB;
const simulate = (cvd: Cvd, c: RGB): RGB => mul(MACHADO[cvd], c).map(clip) as RGB;
function daltonize(cvd: Cvd, c: RGB): RGB {
  const sim = simulate(cvd, c);
  const err: RGB = [c[0] - sim[0], c[1] - sim[1], c[2] - sim[2]];
  const corr = mul(SHIFT[cvd], err);
  return [clip(c[0] + corr[0]), clip(c[1] + corr[1]), clip(c[2] + corr[2])];
}
const css = (c: RGB) => `rgb(${c.map((v) => Math.round(v * 255)).join(",")})`;
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;

const LAMPS: Record<"red" | "yellow" | "green", RGB> = {
  red: hex("#e8262b"),
  yellow: hex("#f4b51c"),
  green: hex("#27b35a"),
};
const OFF: RGB = [0.16, 0.16, 0.17];

function Light({ map, lit }: { map: (c: RGB) => RGB; lit: "red" | "yellow" | "green" }) {
  return (
    <svg viewBox="0 0 120 250" className="cv__light" aria-hidden="true">
      <rect x="20" y="6" width="80" height="210" rx="16" fill="#202124" />
      {(["red", "yellow", "green"] as const).map((k, i) => (
        <circle key={k} cx="60" cy={44 + i * 66} r="24" fill={css(map(k === lit ? LAMPS[k] : OFF))} />
      ))}
      <rect x="54" y="216" width="12" height="30" fill="#202124" />
    </svg>
  );
}

function Sign({ map }: { map: (c: RGB) => RGB }) {
  return (
    <svg viewBox="0 0 120 120" className="cv__sign" aria-hidden="true">
      <circle cx="60" cy="60" r="52" fill={css(map(hex("#d7262e")))} />
      <circle cx="60" cy="60" r="38" fill={css(map(hex("#f5f5f5")))} />
      <rect x="28" y="52" width="64" height="16" rx="3" fill={css(map(hex("#d7262e")))} />
    </svg>
  );
}

export function CvdLab() {
  const { locale } = useI18n();
  const [cvd, setCvd] = useState<Cvd>("protanopia");
  const [lit, setLit] = useState<"red" | "yellow" | "green">("red");
  const [pick, setPick] = useState("#e8262b");

  const views = useMemo(
    () => [
      { key: "orig", map: (c: RGB) => c },
      { key: "sim", map: (c: RGB) => simulate(cvd, c) },
      { key: "dalt", map: (c: RGB) => daltonize(cvd, c) },
      { key: "daltsim", map: (c: RGB) => simulate(cvd, daltonize(cvd, c)) },
    ],
    [cvd],
  );

  const t = {
    tr: {
      types: { protanopia: "Protanopi (kırmızı)", deuteranopia: "Döteranopi (yeşil)", tritanopia: "Tritanopi (mavi)" },
      lamp: "Yanan lamba",
      lamps: { red: "Kırmızı", yellow: "Sarı", green: "Yeşil" },
      views: {
        orig: "Normal görüş",
        sim: "Renk körü birinin gördüğü",
        dalt: "Düzeltilmiş görüntü",
        daltsim: "Düzeltilmişi renk körü biri nasıl görür",
      } as Record<string, string>,
      pixel: "Bir renk seç",
      vec: { orig: "Orijinal", sim: "Simülasyon", err: "Kayıp (fark)", dalt: "Düzeltilmiş" },
      note: "Hesap tarayıcıda, projedeki matrislerle yapılıyor. Ekranlar ve kişiler arası farklar yüzünden simülasyon yaklaşıktır.",
    },
    en: {
      types: { protanopia: "Protanopia (red)", deuteranopia: "Deuteranopia (green)", tritanopia: "Tritanopia (blue)" },
      lamp: "Lit lamp",
      lamps: { red: "Red", yellow: "Yellow", green: "Green" },
      views: {
        orig: "Normal vision",
        sim: "What a colour-blind viewer sees",
        dalt: "Corrected image",
        daltsim: "The corrected image, as a colour-blind viewer sees it",
      } as Record<string, string>,
      pixel: "Pick a colour",
      vec: { orig: "Original", sim: "Simulated", err: "Lost (difference)", dalt: "Corrected" },
      note: "Computed in your browser with the project's matrices. Screens and people differ, so the simulation is approximate.",
    },
  }[locale];

  const p = hex(pick);
  const s = simulate(cvd, p);
  const d = daltonize(cvd, p);
  const e: RGB = [p[0] - s[0], p[1] - s[1], p[2] - s[2]];
  const fmt = (c: RGB) => c.map((v) => v.toFixed(2)).join(", ");

  return (
    <div className="cv">
      <div className="rp__scenarios" role="group">
        {(Object.keys(MACHADO) as Cvd[]).map((k) => (
          <button key={k} className={`filter ${cvd === k ? "filter--on" : ""}`} aria-pressed={cvd === k} onClick={() => setCvd(k)}>
            <span className="filter__dot" aria-hidden="true" />
            {t.types[k]}
          </button>
        ))}
      </div>
      <div className="cv__lampbar">
        <span className="label label--dim">{t.lamp}</span>
        {(["red", "yellow", "green"] as const).map((k) => (
          <button key={k} className={`tool ${lit === k ? "tool__on" : ""}`} onClick={() => setLit(k)}>
            {t.lamps[k]}
          </button>
        ))}
      </div>

      <div className="cv__views">
        {views.map((v) => (
          <figure key={v.key} className={`cv__view cv__view--${v.key}`}>
            <div className="cv__scene">
              <Light map={v.map} lit={lit} />
              <Sign map={v.map} />
            </div>
            <figcaption className="label">{t.views[v.key]}</figcaption>
          </figure>
        ))}
      </div>

      <div className="cv__pixel">
        <label className="cv__picker">
          <span className="label label--dim">{t.pixel}</span>
          <input type="color" value={pick} onChange={(ev) => setPick(ev.target.value)} />
        </label>
        <dl>
          {(
            [
              [t.vec.orig, p],
              [t.vec.sim, s],
              [t.vec.err, null],
              [t.vec.dalt, d],
            ] as [string, RGB | null][]
          ).map(([label, c]) => (
            <div key={label}>
              <dt className="label label--dim">{label}</dt>
              <dd>
                {c ? <span className="cv__chip" style={{ background: css(c) }} /> : <span className="cv__chip cv__chip--err" />}
                <code>{fmt(c ?? e)}</code>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="label label--dim sk__note">{t.note}</p>
    </div>
  );
}

/* ---------- which lamp is lit: colour and position together ---------- */

type Col = "red" | "yellow" | "green" | "unknown";

export function LightDecision() {
  const { locale } = useI18n();
  const [hsv, setHsv] = useState<Col>("yellow");
  const [pos, setPos] = useState<Col>("red");

  const decided: Col = hsv === "unknown" ? pos : pos !== "unknown" && hsv !== pos ? pos : hsv;
  const rule = hsv === "unknown" ? "hsvUnknown" : pos !== "unknown" && hsv !== pos ? "conflict" : "agree";

  const t = {
    tr: {
      hsv: "Renge göre (HSV)",
      pos: "Konuma göre",
      out: "Karar",
      cols: { red: "Kırmızı", yellow: "Sarı", green: "Yeşil", unknown: "Bilinmiyor" },
      posCols: { red: "Üst bölge", yellow: "Orta bölge", green: "Alt bölge", unknown: "Belirsiz" },
      rules: {
        hsvUnknown: "Renk eşiği bir şey bulamadı; konum kullanılıyor.",
        conflict: "İkisi çelişiyor; konuma güveniliyor. Parlama ya da gün batımı kırmızıyı sarı gösterebilir ama lambanın yeri değişmez.",
        agree: "İkisi aynı ya da konum belirsiz; renk kullanılıyor.",
      },
    },
    en: {
      hsv: "By colour (HSV)",
      pos: "By position",
      out: "Decision",
      cols: { red: "Red", yellow: "Yellow", green: "Green", unknown: "Unknown" },
      posCols: { red: "Top zone", yellow: "Middle zone", green: "Bottom zone", unknown: "Unclear" },
      rules: {
        hsvUnknown: "The colour threshold found nothing; position is used.",
        conflict: "They disagree; position wins. Glare or a sunset can make red look yellow, but the lamp doesn't move.",
        agree: "They agree, or position is unclear; colour is used.",
      },
    },
  }[locale];

  const opts: Col[] = ["red", "yellow", "green", "unknown"];
  return (
    <div className="ld">
      <div className="ld__inputs">
        <div>
          <span className="label label--dim">{t.hsv}</span>
          <div className="ld__opts">
            {opts.map((o) => (
              <button key={o} className={`ld__opt ld__opt--${o} ${hsv === o ? "ld__opt--on" : ""}`} onClick={() => setHsv(o)}>
                {t.cols[o]}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label label--dim">{t.pos}</span>
          <div className="ld__opts">
            {opts.map((o) => (
              <button key={o} className={`ld__opt ld__opt--${o} ${pos === o ? "ld__opt--on" : ""}`} onClick={() => setPos(o)}>
                {t.posCols[o]}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="ld__out" aria-live="polite">
        <span className="label label--dim">{t.out}</span>
        <strong className={`ld__decided ld__opt--${decided}`}>{t.cols[decided]}</strong>
        <p>{t.rules[rule]}</p>
      </div>
    </div>
  );
}

/* ---------- temporal smoothing: majority over the last frames ---------- */

const WINDOW = 7;
const START = [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0];

export function SmoothingDemo() {
  const { locale } = useI18n();
  const [raw, setRaw] = useState(START);
  const smoothed = raw.map((_, i) => {
    const win = raw.slice(Math.max(0, i - WINDOW + 1), i + 1);
    return win.reduce((a, b) => a + b, 0) / win.length >= 0.5 ? 1 : 0;
  });
  const flips = (arr: number[]) => arr.slice(1).filter((v, i) => v !== arr[i]).length;

  const t = {
    tr: {
      raw: "Modelin kare kare tespiti",
      out: "Ekrana yansıyan",
      hint: "Bir kareye tıklayıp tespiti aç/kapat.",
      flips: (a: number, b: number) => `Durum değişimi: ham ${a}, yumuşatılmış ${b}`,
      note: "Bir nesne son birkaç karenin en az yarısında görüldüyse gösteriliyor. Tek karelik kaçırmalar ve yanlış tespitler kaybolur, bedeli kısa bir gecikmedir.",
    },
    en: {
      raw: "Model's per-frame detection",
      out: "What's shown",
      hint: "Click a frame to toggle its detection.",
      flips: (a: number, b: number) => `State changes: raw ${a}, smoothed ${b}`,
      note: "An object is shown if it was seen in at least half of the last few frames. One-frame misses and false hits disappear; the cost is a short delay.",
    },
  }[locale];

  return (
    <div className="sm">
      <span className="label label--dim">{t.hint}</span>
      <div className="sm__rows">
        <span className="label">{t.raw}</span>
        <div className="sm__cells">
          {raw.map((v, i) => (
            <button
              key={i}
              className={`sm__cell ${v ? "sm__cell--on" : ""}`}
              aria-label={`${i + 1}`}
              aria-pressed={!!v}
              onClick={() => setRaw((r) => r.map((x, j) => (j === i ? 1 - x : x)))}
            />
          ))}
        </div>
        <span className="label">{t.out}</span>
        <div className="sm__cells">
          {smoothed.map((v, i) => (
            <span key={i} className={`sm__cell sm__cell--out ${v ? "sm__cell--on" : ""}`} />
          ))}
        </div>
      </div>
      <p className="label label--dim">{t.flips(flips(raw), flips(smoothed))}</p>
      <p className="label label--dim sk__note">{t.note}</p>
    </div>
  );
}
