/** A seven-sided shape with soft corners, like a cut piece of jaggery. */
function facets(radius: number, soft: number, wobble = [1, 0.97, 1.02, 0.98, 1.01, 0.97, 1]) {
  const points = wobble.map((w, i) => {
    const a = (i / wobble.length) * Math.PI * 2 - Math.PI / 2;
    return [500 + Math.cos(a) * radius * w, 500 + Math.sin(a) * radius * w];
  });
  const towards = (a: number[], b: number[]) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [a[0] + ((b[0] - a[0]) * soft) / length, a[1] + ((b[1] - a[1]) * soft) / length].map((v) => v.toFixed(1));
  };
  return (
    points
      .map((p, i) => {
        const before = points[(i + points.length - 1) % points.length];
        const after = points[(i + 1) % points.length];
        return `${i ? "L" : "M"}${towards(p, before)}Q${p.map((v) => v.toFixed(1))} ${towards(p, after)}`;
      })
      .join("") + "Z"
  );
}
const SHAPE = facets(496, 70);

export function BadgeShape() {
  return (
    <svg className="badge-shape" viewBox="0 0 1000 1000" aria-hidden="true">
      <path d={SHAPE} />
    </svg>
  );
}

export function BadgeText({ phrases }: { phrases: string[] }) {
  return (
    <svg className="badge-text" viewBox="0 0 1000 1000" aria-hidden="true">
      <path id="badge-circle" d="M500 170a330 330 0 1 1-.01 0" fill="none" />
      <text>
        <textPath href="#badge-circle" textLength="2050" lengthAdjust="spacing">
          {phrases.map((phrase) => (
            <tspan key={phrase}>
              {phrase}
              <tspan className="mark"> ◆ </tspan>
            </tspan>
          ))}
        </textPath>
      </text>
    </svg>
  );
}
