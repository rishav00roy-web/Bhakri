import type { Flour } from "@/lib/content";

/** The drawn ear of a grain, filled with the current text colour. */
export function Ear({ id, className = "", style }: { id: Flour["id"]; className?: string; style?: React.CSSProperties }) {
  return (
    <span
      className={`ear ${className}`}
      style={{ ...style, maskImage: `url(images/ear-${id}.svg)`, WebkitMaskImage: `url(images/ear-${id}.svg)` }}
      aria-hidden="true"
    />
  );
}
