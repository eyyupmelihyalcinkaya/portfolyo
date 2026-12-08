"use client";

import { useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

/*
 * Embeddings drawn as directions on a half circle. Cosine similarity only
 * depends on the angle between two vectors, so a 2D picture keeps the idea
 * honest; K stretches angles so the spread looks like real sentence vectors.
 */
const K = 2.2;
const CX = 270;
const CY = 280;
const R = 230;

const ENTRIES = [
  { deg: 38, tr: "Staj başvurusu nasıl yapılır?", en: "How does the internship application work?" },
  { deg: 64, tr: "Staj defteri ne zaman teslim edilir?", en: "When is the internship logbook due?" },
  { deg: 98, tr: "Zorunlu staj kaç iş günü?", en: "How many work days is the compulsory internship?" },
  { deg: 132, tr: "Ders kaydı ne zaman başlıyor?", en: "When does course registration open?" },
  { deg: 158, tr: "Yaz okulu ücreti ne kadar?", en: "How much is summer school?" },
];

const rad = (d: number) => (d * Math.PI) / 180;
const tip = (deg: number, r = R): [number, number] => [CX + r * Math.cos(rad(deg)), CY - r * Math.sin(rad(deg))];
const sim = (a: number, b: number) => Math.cos(rad(Math.min(Math.abs(a - b) * K, 180)));

export function CachePlayground() {
  const { locale } = useI18n();
  const [q, setQ] = useState(45);
  const [th, setTh] = useState(0.8);
  const svg = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const scored = ENTRIES.map((e) => ({ ...e, s: sim(q, e.deg) })).sort((a, b) => b.s - a.s);
  const best = scored[0];
  const hit = best.s >= th;
  const half = Math.acos(th) / rad(1) / K; // cone half-angle in drawing degrees

  const fromPointer = (e: React.PointerEvent) => {
    const el = svg.current;
    if (!el) return;
    const pt = el.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(el.getScreenCTM()?.inverse());
    const deg = (Math.atan2(CY - p.y, p.x - CX) * 180) / Math.PI;
    setQ(Math.round(Math.max(5, Math.min(175, deg))));
  };

  const a0 = tip(q - half, R + 8);
  const a1 = tip(q + half, R + 8);
  const cone = `M ${CX} ${CY} L ${a0[0]} ${a0[1]} A ${R + 8} ${R + 8} 0 0 0 ${a1[0]} ${a1[1]} Z`;

  const t = {
    tr: {
      drag: "Turuncu oku sürükle ya da kaydırıcıyı kullan",
      query: "Gelen sorunun yönü",
      thr: "Benzerlik eşiği",
      hit: "Cache'ten döner",
      miss: "Model çağrılır",
      hitBody: `“${best.tr}” sorusunun cevabı, model hiç çağrılmadan gönderilir.`,
      missBody: "Eşiği geçen kayıt yok. Soru belge aramasına ve modele gider.",
      note: "Gerçek vektörler binlerce boyutlu; burada iki boyuta indirildi ve değerler temsili. kosinüs benzerliği yalnızca iki vektör arasındaki açıya bağlı olduğu için fikir aynı kalıyor.",
    },
    en: {
      drag: "Drag the orange arrow or use the slider",
      query: "Direction of the incoming question",
      thr: "Similarity threshold",
      hit: "Served from cache",
      miss: "The model is called",
      hitBody: `The answer to “${best.en}” is sent without calling the model.`,
      missBody: "No entry clears the threshold. The question goes on to document search and the model.",
      note: "Real vectors have thousands of dimensions; they are flattened to two here and the values are illustrative. cosine similarity only depends on the angle between two vectors, so the idea holds.",
    },
  }[locale];

  return (
    <div className="cp">
      <div className="cp__board">
        <svg
          ref={svg}
          className="cp__svg"
          viewBox="0 0 540 310"
          onPointerDown={(e) => {
            dragging.current = true;
            (e.target as Element).setPointerCapture?.(e.pointerId);
            fromPointer(e);
          }}
          onPointerMove={(e) => dragging.current && fromPointer(e)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
          role="img"
          aria-label={hit ? t.hit : t.miss}
        >
          <path d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`} className="cp__arc" />
          <line x1={CX - R - 10} y1={CY} x2={CX + R + 10} y2={CY} className="cp__arc" />
          <path d={cone} className={`cp__cone ${hit ? "cp__cone--hit" : ""}`} />

          {ENTRIES.map((e) => {
            const [x, y] = tip(e.deg);
            const isBest = hit && e.deg === best.deg;
            return (
              <g key={e.deg} className={`cp__entry ${isBest ? "cp__entry--best" : ""}`}>
                <line x1={CX} y1={CY} x2={x} y2={y} />
                <circle cx={x} cy={y} r="6" />
              </g>
            );
          })}

          {(() => {
            const [x, y] = tip(q, R - 4);
            return (
              <g className="cp__query">
                <line x1={CX} y1={CY} x2={x} y2={y} />
                <circle cx={x} cy={y} r="11" className="cp__handle" />
              </g>
            );
          })()}
        </svg>
        <p className="label label--dim cp__hint">{t.drag}</p>
      </div>

      <div className="cp__side">
        <label className="cp__field">
          <span className="label label--dim">{t.query}</span>
          <input type="range" min={5} max={175} value={q} onChange={(e) => setQ(+e.target.value)} />
        </label>
        <label className="cp__field">
          <span className="label label--dim">
            {t.thr} <strong className="cp__num">{th.toFixed(2)}</strong>
          </span>
          <input type="range" min={0.6} max={0.99} step={0.01} value={th} onChange={(e) => setTh(+e.target.value)} />
        </label>

        <ol className="cp__list">
          {scored.map((e) => (
            <li key={e.deg} className={e.s >= th ? "cp__row--in" : ""}>
              <span className="cp__q">{e[locale]}</span>
              <span className="cp__bar">
                <span style={{ width: `${Math.max(0, e.s) * 100}%` }} />
                <i style={{ left: `${th * 100}%` }} />
              </span>
              <span className="label cp__score">{e.s.toFixed(2)}</span>
            </li>
          ))}
        </ol>

        <p className="cp__verdict" aria-live="polite">
          <span className={`cp__badge ${hit ? "cp__badge--hit" : ""}`}>{hit ? t.hit : t.miss}</span>
          {hit ? t.hitBody : t.missBody}
        </p>
      </div>
      <p className="label label--dim cp__note">{t.note}</p>
    </div>
  );
}

// illustrative cut-offs for the demo, not the production values
const GATE_SCORE = 0.6;
const GATE_LEN = 150;

export function WriteGates() {
  const { locale } = useI18n();
  const [first, setFirst] = useState(true);
  const [negative, setNegative] = useState(false);
  const [score, setScore] = useState(0.72);
  const [len, setLen] = useState(340);

  const t = {
    tr: {
      lead: "Cevap bittikten sonra cache'e yazılmadan önce sırayla dört kontrolden geçer. İlk kalan kontrol yazmayı durdurur. Demodaki eşikler temsili.",
      first: "Sohbetin ilk sorusu",
      negative: "Cevapta “bilgi bulunamadı” gibi bir kalıp var",
      score: "En iyi reranker skoru",
      len: "Cevap uzunluğu (karakter)",
      gates: [
        ["İlk soru mu?", "Takip sorularının embedding'i önceki bağlamı taşır."],
        ["Olumsuz kalıp yok mu?", "“Bilmiyorum” cevabını cache'lemek, aynı soruyu herkese kalıcı olarak cevapsız bırakır."],
        ["Reranker skoru eşiğin üstünde mi?", "Cevap gerçekten ilgili bir belge parçasına dayanıyor mu?"],
        ["Cevap yeterince uzun mu?", "Kısa cevaplar genelde kaçamak cevaplardır."],
      ],
      yes: "Cache'e yazılır",
      no: "Yazılmaz",
    },
    en: {
      lead: "Once an answer is finished it passes four checks, in order, before it can be cached. The first failing check stops the write. The cut-offs in this demo are illustrative.",
      first: "First question of the chat",
      negative: "The answer contains a phrase like “no information found”",
      score: "Best reranker score",
      len: "Answer length (characters)",
      gates: [
        ["First question?", "A follow-up's embedding carries earlier context."],
        ["No negative phrase?", "Caching “I don't know” would leave that question unanswered for everyone."],
        ["Reranker score above the threshold?", "Does the answer really rest on a relevant document chunk?"],
        ["Is the answer long enough?", "Short answers tend to be evasive ones."],
      ],
      yes: "Written to the cache",
      no: "Not written",
    },
  }[locale];

  const pass = [first, !negative, score >= GATE_SCORE, len >= GATE_LEN];
  const stop = pass.indexOf(false);

  return (
    <div className="wg">
      <p className="wg__lead">{t.lead}</p>
      <div className="wg__grid">
        <div className="wg__controls">
          <label className="wg__check">
            <input type="checkbox" checked={first} onChange={(e) => setFirst(e.target.checked)} />
            {t.first}
          </label>
          <label className="wg__check">
            <input type="checkbox" checked={negative} onChange={(e) => setNegative(e.target.checked)} />
            {t.negative}
          </label>
          <label className="cp__field">
            <span className="label label--dim">
              {t.score} <strong className="cp__num">{score.toFixed(2)}</strong>
            </span>
            <input type="range" min={0} max={1} step={0.01} value={score} onChange={(e) => setScore(+e.target.value)} />
          </label>
          <label className="cp__field">
            <span className="label label--dim">
              {t.len} <strong className="cp__num">{len}</strong>
            </span>
            <input type="range" min={0} max={600} step={10} value={len} onChange={(e) => setLen(+e.target.value)} />
          </label>
        </div>

        <ol className="wg__gates" aria-live="polite">
          {t.gates.map(([title, why], i) => {
            const state = stop === -1 || i < stop ? "pass" : i === stop ? "fail" : "skip";
            return (
              <li key={title} className={`wg__gate wg__gate--${state}`}>
                <span className="wg__mark" aria-hidden="true" />
                <div>
                  <strong>{title}</strong>
                  <span>{why}</span>
                </div>
              </li>
            );
          })}
          <li className={`wg__result ${stop === -1 ? "wg__result--yes" : ""}`}>{stop === -1 ? t.yes : t.no}</li>
        </ol>
      </div>
    </div>
  );
}
