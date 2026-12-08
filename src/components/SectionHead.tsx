import { ChalkRule } from "./ChalkRule";

/** Section title hanging from a short thread, like the dot under the M. */
export function SectionHead({ title, variant = 0 }: { title: string; variant?: number }) {
  return (
    <div className="section-head">
      <span className="section-head__thread" aria-hidden="true" />
      <h2 className="section-head__title chalk-type">{title}</h2>
      <ChalkRule className="section-head__rule" variant={variant} />
    </div>
  );
}
