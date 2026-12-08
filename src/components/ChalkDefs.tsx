/**
 * SVG filters that give strokes and headings the dry-chalk edge of the logo.
 * - #chalk: rough edge + grain holes, for the mark and drawn rules.
 * - #chalk-type: lighter version for large headings, keeps letters readable.
 */
export function ChalkDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <filter id="chalk" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="4" result="edge" />
          <feDisplacementMap in="SourceGraphic" in2="edge" scale="5" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="11" result="grain" />
          <feColorMatrix
            in="grain"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -0.05"
            result="grainAlpha"
          />
          <feComposite in="rough" in2="grainAlpha" operator="in" />
        </filter>
        <filter id="chalk-type" x="-2%" y="-10%" width="104%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="2" result="edge" />
          <feDisplacementMap in="SourceGraphic" in2="edge" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="1.8" numOctaves="1" seed="9" result="grain" />
          <feColorMatrix
            in="grain"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 0.1"
            result="grainAlpha"
          />
          <feComposite in="rough" in2="grainAlpha" operator="in" />
        </filter>
        {/* for the logo's rope: a fixed user-space region, because a straight vertical
            line has a zero-width bounding box and a bbox-relative region would clip it away */}
        <filter id="chalk-rope" filterUnits="userSpaceOnUse" x="-400" y="0" width="1700" height="1300">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="4" result="edge" />
          <feDisplacementMap in="SourceGraphic" in2="edge" scale="3" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="11" result="grain" />
          <feColorMatrix
            in="grain"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 0.1"
            result="grainAlpha"
          />
          <feComposite in="rough" in2="grainAlpha" operator="in" />
        </filter>
        {/* for stretched rules: small displacement so a 4px line doesn't shred */}
        <filter id="chalk-line" x="-1%" y="-60%" width="102%" height="220%">
          <feTurbulence type="fractalNoise" baseFrequency="0.08 0.9" numOctaves="2" seed="5" result="edge" />
          <feDisplacementMap in="SourceGraphic" in2="edge" scale="2" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="0.35 1.2" numOctaves="1" seed="13" result="grain" />
          <feColorMatrix
            in="grain"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.4 0 0 0 0.05"
            result="grainAlpha"
          />
          <feComposite in="rough" in2="grainAlpha" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}
