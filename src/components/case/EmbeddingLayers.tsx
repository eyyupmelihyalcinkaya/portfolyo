"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

/*
 * How a question becomes a vector inside a decoder-style embedding model
 * (a stack of transformer layers; the last token's final hidden state
 * is the sentence vector).
 * Only five layers are drawn; the gap stands for the ones in between.
 */
const ROWS = [
  { label: "1", y: 296 },
  { label: "2", y: 246 },
  { label: "3", y: 196 },
  { label: "N-1", y: 112 },
  { label: "N", y: 62 },
];
const TOKEN_Y = 352;
const COL0 = 170;
const DX = 96;
const CELL = 30;
const VEC = { x: 750, y: 70, cell: 26, n: 8 };

// stable pseudo-random shades for the 64 drawn vector cells
const SHADES = Array.from({ length: VEC.n * VEC.n }, (_, i) => {
  const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return 0.15 + 0.85 * (v - Math.floor(v));
});

export function EmbeddingLayers() {
  const { locale } = useI18n();
  const tokens = locale === "tr" ? ["Staja", " nasıl", " başvur", "urum", "?", "[EOS]"] : ["How", " do", " I", " apply", "?", "[EOS]"];
  const last = tokens.length - 1;
  const [phase, setPhase] = useState(-1); // -1 idle, 0..ROWS.length-1 layers, ROWS.length = pooled
  const [focus, setFocus] = useState(last);
  const root = useRef<HTMLDivElement>(null);

  const play = () => setPhase(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setPhase(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? ROWS.length : 0);
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (phase < 0 || phase >= ROWS.length) return;
    const id = setTimeout(() => setPhase((p) => p + 1), 650);
    return () => clearTimeout(id);
  }, [phase]);

  const x = (j: number) => COL0 + j * DX;
  const pooled = phase >= ROWS.length;

  const t = {
    tr: {
      play: "Tekrar oynat",
      tokens: "Token'lar",
      layer: "Katman",
      pick: "Bir token'a tıkla: o token'ın her katmanda hangi token'lara baktığını gösterir.",
      vec: "binlerce boyutlu vektör (64'ü çizildi)",
      take: "Son token'ın son katmandaki hali",
      cap: "Embedding modeli de bir dil modeli. Soru token'lara bölünür ve her token onlarca katmandan geçer. Her katmanda bir token yalnızca kendisine ve önceki token'lara bakabilir. Bu yüzden sona eklenen [EOS] token'ı, son katmana vardığında bütün soruyu görmüş olur; onun oradaki hali sorunun vektörü olarak alınır, normalize edilir ve cache'teki vektörlerle karşılaştırılır.",
    },
    en: {
      play: "Play again",
      tokens: "Tokens",
      layer: "Layer",
      pick: "Click a token to see which tokens it looks at in every layer.",
      vec: "high-dimensional vector (64 cells drawn)",
      take: "Last token, last layer",
      cap: "The embedding model is a language model too. The question is split into tokens and every token passes through dozens of layers. In each layer a token can only look at itself and the tokens before it. So the [EOS] token added at the end has seen the whole question by the last layer; its state there is taken as the question's vector, normalised, and compared with the vectors in the cache.",
    },
  }[locale];

  return (
    <div className="el" ref={root}>
      <div className="qt__scroll">
      <svg className="el__svg" viewBox="0 0 1000 400" role="img" aria-label={t.cap}>
        {/* attention: in each drawn layer, the focused token looks back at itself and earlier tokens */}
        {ROWS.slice(1).map((row, r) => {
          if (r === 2) return null; // no lines across the skipped layers
          const below = ROWS[r];
          const lit = phase >= r + 1;
          return tokens.map((_, j) =>
            tokens.slice(0, j + 1).map((__, i) => {
              const on = j === focus;
              return (
                <line
                  key={`${r}-${j}-${i}`}
                  x1={x(i)}
                  y1={below.y}
                  x2={x(j)}
                  y2={row.y}
                  className={`el__att ${lit ? "el__att--lit" : ""} ${on ? "el__att--on" : ""}`}
                />
              );
            }),
          );
        })}
        {/* token → first layer */}
        {tokens.map((_, j) => (
          <line key={`in-${j}`} x1={x(j)} y1={TOKEN_Y - 16} x2={x(j)} y2={ROWS[0].y} className={`el__att ${phase >= 0 ? "el__att--lit" : ""}`} />
        ))}

        {/* layer bands */}
        {ROWS.map((row, r) => (
          <g key={row.label}>
            <text x={COL0 - 30} y={row.y + 5} className="el__layer">
              {t.layer} {row.label}
            </text>
            {tokens.map((_, j) => {
              const lit = phase >= r;
              const isOut = j === last && r === ROWS.length - 1 && pooled;
              return (
                <rect
                  key={j}
                  x={x(j) - CELL / 2}
                  y={row.y - CELL / 2 + 4}
                  width={CELL}
                  height={CELL - 8}
                  rx="5"
                  className={`el__cell ${lit ? "el__cell--lit" : ""} ${j === focus ? "el__cell--focus" : ""} ${isOut ? "el__cell--out" : ""}`}
                  style={{ transitionDelay: `${j * 40}ms` }}
                />
              );
            })}
          </g>
        ))}
        <text x={x(2.5)} y={160} className="el__gap">
          ⋮
        </text>

        {/* tokens */}
        {tokens.map((tok, j) => (
          <g
            key={tok + j}
            className={`el__tok ${j === focus ? "el__tok--on" : ""} ${j === last ? "el__tok--eos" : ""}`}
            onClick={() => setFocus(j)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setFocus(j)}
          >
            <rect x={x(j) - 43} y={TOKEN_Y - 16} width="86" height="34" rx="17" />
            <text x={x(j)} y={TOKEN_Y + 6}>
              {tok.trim()}
            </text>
          </g>
        ))}

        {/* pooling arrow and the vector */}
        <path
          d={`M ${x(last) + 22} ${ROWS[4].y} C ${x(last) + 90} ${ROWS[4].y}, ${VEC.x - 70} ${VEC.y + 20}, ${VEC.x - 12} ${VEC.y + 20}`}
          className={`el__pool ${pooled ? "el__pool--on" : ""}`}
        />
        <text x={x(last) + 30} y={ROWS[4].y - 22} className={`el__note ${pooled ? "el__note--on" : ""}`}>
          {t.take}
        </text>
        {SHADES.map((v, i) => (
          <rect
            key={i}
            x={VEC.x + (i % VEC.n) * VEC.cell}
            y={VEC.y + Math.floor(i / VEC.n) * VEC.cell}
            width={VEC.cell - 4}
            height={VEC.cell - 4}
            rx="3"
            className="el__v"
            style={{ opacity: pooled ? v : 0.08, transitionDelay: pooled ? `${i * 12}ms` : "0ms" }}
          />
        ))}
        <text x={VEC.x} y={VEC.y + VEC.n * VEC.cell + 22} className="el__note el__note--on">
          {t.vec}
        </text>
      </svg>
      </div>
      <div className="el__foot">
        <p className="label label--dim">{t.pick}</p>
        <button className="tool" onClick={play}>
          {t.play}
        </button>
      </div>
      <p className="el__cap">{t.cap}</p>
    </div>
  );
}
