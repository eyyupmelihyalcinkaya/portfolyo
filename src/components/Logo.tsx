"use client";

import { useRope } from "./useRope";

type LogoProps = {
  className?: string;
  /** Draw pieces one after another on mount. */
  animate?: boolean;
  /** Turn the plumb line into a rope you can grab and fling. */
  swing?: boolean;
  title?: string;
};

// The rope hangs from the M's vertex; LENGTH reaches the orange dot.
const PIVOT = { x: 437, y: 468 };
const LENGTH = 225;
const BOB = { x: PIVOT.x, y: PIVOT.y + LENGTH };

/**
 * The mark is an M and a Y drawn as one figure: the M's two diagonals
 * are also the arms of the Y, and the hanging line is the Y's stem.
 */
export function Logo({ className, animate = false, swing = false, title = "EMY" }: LogoProps) {
  const { svgRef, ropeRef, bobRef, grabRef, handlers } = useRope({ enabled: swing, pivot: PIVOT, length: LENGTH });

  return (
    <svg
      ref={svgRef}
      viewBox="220 268 448 448"
      className={`logo ${animate ? "logo--draw" : ""} ${swing ? "logo--swing" : ""} ${className ?? ""}`}
      role="img"
      aria-label={title}
      {...handlers}
    >
      <g filter="url(#chalk)" fill="currentColor">
        {/* M only: the two stems and the baseline */}
        <polygon className="logo__piece" style={{ ["--i" as string]: 0 }} points="283,290 308,282 307,523 286,527" />
        <polygon className="logo__piece" style={{ ["--i" as string]: 3 }} points="574,290 596,282 598,520 576,524" />
        <polygon className="logo__piece logo__base" style={{ ["--i" as string]: 4 }} points="231,531 652,521 653,527 232,538" />
        {/* shared by M and Y: the diagonals */}
        <g className="logo__y">
          <polygon className="logo__piece" style={{ ["--i" as string]: 1 }} points="287,297 306,282 447,458 428,474" />
          <polygon className="logo__piece" style={{ ["--i" as string]: 2 }} points="433,463 582,286 590,292 441,470" />
        </g>
      </g>

      {/* Y only: the stem, which is a rope */}
      <g className="logo__y" filter="url(#chalk-rope)">
        <path
          ref={ropeRef}
          className="logo__piece logo__thread"
          style={{ ["--i" as string]: 5 }}
          d={`M${PIVOT.x} ${PIVOT.y} L${BOB.x} ${BOB.y}`}
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <circle ref={bobRef} className="logo__dot" cx={BOB.x} cy={BOB.y} r="15" fill="var(--ember)" />
      {swing && <circle ref={grabRef} className="logo__grab" cx={BOB.x} cy={BOB.y} r="46" fill="transparent" />}

    </svg>
  );
}
