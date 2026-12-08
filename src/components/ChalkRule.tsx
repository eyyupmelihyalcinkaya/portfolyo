type ChalkRuleProps = {
  className?: string;
  /** Picks one of a few hand-drawn variants so neighbouring rules don't repeat. */
  variant?: number;
};

// Each rule is a long thin quad with a slight tilt, like the baseline under the M.
const VARIANTS = [
  "2,5 998,2 999,8 3,11",
  "1,3 997,5 999,10 2,9",
  "3,4 999,3 998,9 1,10",
  "2,6 996,4 999,9 2,12",
];

export function ChalkRule({ className, variant = 0 }: ChalkRuleProps) {
  const points = VARIANTS[Math.abs(variant) % VARIANTS.length];
  return (
    <svg
      className={`chalk-rule ${className ?? ""}`}
      viewBox="0 0 1000 14"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polygon points={points} fill="currentColor" filter="url(#chalk-line)" />
    </svg>
  );
}
