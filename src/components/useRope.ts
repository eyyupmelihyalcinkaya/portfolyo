"use client";

import { useCallback, useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

type Options = {
  enabled: boolean;
  /** Fixed end of the rope, in SVG viewBox units. */
  pivot: { x: number; y: number };
  /** Rope length in viewBox units. */
  length: number;
};

/*
 * A rope as a chain of Verlet particles with distance constraints (position-based dynamics).
 * The bob at the end is heavy and the rope is light, so it swings like a pendulum
 * but bends, whips and goes slack like a string.
 *
 * Scale: the rope (225 units) stands for ~0.7 m, so 1 m ≈ 320 units and g ≈ 3140 units/s².
 */
const SEGMENTS = 14;
const GRAVITY = 3140;
const STEP = 1 / 240; // fixed physics step, seconds
const ITERATIONS = 14; // constraint passes per step: more = stiffer, less stretchy rope
const AIR = 0.9989; // velocity kept per step (light air drag, ~23% speed lost per second)
const ROPE_INV_MASS = 1;
const BOB_INV_MASS = 0.08; // bob ≈ 12× a rope node
const GRAB_RADIUS = 48; // viewBox units around a node that count as touching it
const REST_EPS = 0.004;

export function useRope({ enabled, pivot, length }: Options) {
  const svgRef = useRef<SVGSVGElement>(null);
  const ropeRef = useRef<SVGPathElement>(null);
  const bobRef = useRef<SVGCircleElement>(null);
  const grabRef = useRef<SVGCircleElement>(null);

  const seg = length / SEGMENTS;
  const sim = useRef<{
    x: Float64Array;
    y: Float64Array;
    px: Float64Array;
    py: Float64Array;
    w: Float64Array;
    grabbed: number;
    pointerId: number;
    target: { x: number; y: number };
    raf: number;
    lastFrame: number;
    acc: number;
  } | null>(null);

  // lazily build the chain, hanging straight down at rest
  const state = useCallback(() => {
    if (!sim.current) {
      const n = SEGMENTS + 1;
      const x = new Float64Array(n);
      const y = new Float64Array(n);
      const w = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        x[i] = pivot.x;
        y[i] = pivot.y + i * seg;
        w[i] = i === 0 ? 0 : i === n - 1 ? BOB_INV_MASS : ROPE_INV_MASS;
      }
      sim.current = {
        x,
        y,
        px: x.slice(),
        py: y.slice(),
        w,
        grabbed: -1,
        pointerId: -1,
        target: { x: 0, y: 0 },
        raf: 0,
        lastFrame: 0,
        acc: 0,
      };
    }
    return sim.current;
  }, [pivot.x, pivot.y, seg]);

  const render = useCallback(() => {
    const st = sim.current;
    if (!st) return;
    const { x, y } = st;
    const last = SEGMENTS;
    // smooth curve through the nodes: quadratic segments between midpoints
    let d = `M${x[0].toFixed(2)} ${y[0].toFixed(2)}`;
    for (let i = 1; i < last; i++) {
      const mx = (x[i] + x[i + 1]) / 2;
      const my = (y[i] + y[i + 1]) / 2;
      d += ` Q${x[i].toFixed(2)} ${y[i].toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)}`;
    }
    d += ` L${x[last].toFixed(2)} ${y[last].toFixed(2)}`;
    ropeRef.current?.setAttribute("d", d);
    for (const el of [bobRef.current, grabRef.current]) {
      el?.setAttribute("cx", x[last].toFixed(2));
      el?.setAttribute("cy", y[last].toFixed(2));
    }
  }, []);

  const step = useCallback(
    (alpha: number, from: { x: number; y: number } | null) => {
      const st = sim.current!;
      const { x, y, px, py, w, grabbed } = st;
      const n = SEGMENTS + 1;

      for (let i = 1; i < n; i++) {
        if (i === grabbed) {
          // kinematic: walk toward the pointer so the hand's speed becomes the rope's speed
          px[i] = x[i];
          py[i] = y[i];
          x[i] = from!.x + (st.target.x - from!.x) * alpha;
          y[i] = from!.y + (st.target.y - from!.y) * alpha;
          continue;
        }
        const vx = (x[i] - px[i]) * AIR;
        const vy = (y[i] - py[i]) * AIR;
        px[i] = x[i];
        py[i] = y[i];
        x[i] += vx;
        y[i] += vy + GRAVITY * STEP * STEP;
      }

      for (let k = 0; k < ITERATIONS; k++) {
        for (let i = 0; i < n - 1; i++) {
          const j = i + 1;
          const wi = i === grabbed ? 0 : w[i];
          const wj = j === grabbed ? 0 : w[j];
          const sum = wi + wj;
          if (sum === 0) continue;
          const dx = x[j] - x[i];
          const dy = y[j] - y[i];
          const dist = Math.hypot(dx, dy) || 1e-6;
          const diff = (dist - seg) / dist / sum;
          x[i] += dx * diff * wi;
          y[i] += dy * diff * wi;
          x[j] -= dx * diff * wj;
          y[j] -= dy * diff * wj;
        }
      }
    },
    [seg]
  );

  const wake = useCallback(() => {
    const st = state();
    if (st.raf) return;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - st.lastFrame) / 1000); // clamp after a background tab
      st.lastFrame = now;
      st.acc += dt;
      const steps = Math.floor(st.acc / STEP);
      st.acc -= steps * STEP;

      const g = st.grabbed;
      const from = g > 0 ? { x: st.x[g], y: st.y[g] } : null;
      for (let s = 1; s <= steps; s++) step(s / steps, from);
      render();

      // stop the loop once everything hangs still
      if (st.grabbed < 0) {
        let moving = false;
        for (let i = 1; i <= SEGMENTS && !moving; i++) {
          if (Math.abs(st.x[i] - st.px[i]) > REST_EPS || Math.abs(st.y[i] - st.py[i]) > REST_EPS) moving = true;
        }
        if (!moving && Math.abs(st.x[SEGMENTS] - pivot.x) < 0.5) {
          st.raf = 0;
          return;
        }
      }
      st.raf = requestAnimationFrame(tick);
    };

    st.lastFrame = performance.now();
    st.acc = 0;
    st.raf = requestAnimationFrame(tick);
  }, [render, step, state, pivot.x]);

  useEffect(() => {
    return () => {
      if (sim.current?.raf) cancelAnimationFrame(sim.current.raf);
    };
  }, []);

  const toSvg = useCallback((clientX: number, clientY: number) => {
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return null;
    return new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  }, []);

  /** Index of the rope node under the pointer (bob preferred), or -1. */
  const nodeAt = useCallback(
    (clientX: number, clientY: number) => {
      const p = toSvg(clientX, clientY);
      if (!p) return -1;
      const st = state();
      let best = -1;
      let bestD = GRAB_RADIUS;
      for (let i = SEGMENTS; i >= 2; i--) {
        const d = Math.hypot(st.x[i] - p.x, st.y[i] - p.y) - (i === SEGMENTS ? 14 : 0);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      return best;
    },
    [toSvg, state]
  );

  // A touch that lands on the rope must not scroll the page.
  useEffect(() => {
    const svg = svgRef.current;
    if (!enabled || !svg) return;
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t && nodeAt(t.clientX, t.clientY) > 0) e.preventDefault();
    };
    svg.addEventListener("touchstart", onTouchStart, { passive: false });
    return () => svg.removeEventListener("touchstart", onTouchStart);
  }, [enabled, nodeAt]);

  const setTarget = (clientX: number, clientY: number) => {
    const st = state();
    const p = toSvg(clientX, clientY);
    if (!p || st.grabbed < 0) return;
    // a node can't be pulled farther from the pivot than the rope above it allows
    const reach = st.grabbed * seg;
    const dx = p.x - pivot.x;
    const dy = p.y - pivot.y;
    const d = Math.hypot(dx, dy);
    const k = d > reach ? reach / d : 1;
    st.target = { x: pivot.x + dx * k, y: pivot.y + dy * k };
  };

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!enabled || e.button > 0) return;
    const i = nodeAt(e.clientX, e.clientY);
    if (i < 0) return;
    const st = state();
    st.grabbed = i;
    st.pointerId = e.pointerId;
    setTarget(e.clientX, e.clientY);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* pointer already gone: the drag still works while it stays over the logo */
    }
    e.currentTarget.classList.add("logo--dragging");
    wake();
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const st = sim.current;
    if (!st || st.grabbed < 0 || e.pointerId !== st.pointerId) return;
    setTarget(e.clientX, e.clientY);
  };

  const release = (e: ReactPointerEvent<SVGSVGElement>) => {
    const st = sim.current;
    if (!st || st.grabbed < 0 || e.pointerId !== st.pointerId) return;
    st.grabbed = -1; // the node keeps its last velocity through x - px
    st.pointerId = -1;
    e.currentTarget.classList.remove("logo--dragging");
    wake();
  };

  return {
    svgRef,
    ropeRef,
    bobRef,
    grabRef,
    handlers: enabled
      ? { onPointerDown, onPointerMove, onPointerUp: release, onPointerCancel: release }
      : {},
  };
}
