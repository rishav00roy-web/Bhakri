import { solapur, towns } from "@/lib/content";

const W = 1000;
const H = 490;
const place = ({ lat, lon }: { lat: number; lon: number }) => ({
  x: 60 + ((lon - 72.88) / (76.62 - 72.88)) * 850,
  y: 60 + ((19.08 - lat) / (19.08 - 17.66)) * 340,
});
const offsets = {
  l: { dx: -16, dy: 7, textAnchor: "end" },
  r: { dx: 16, dy: 7, textAnchor: "start" },
  t: { dx: 0, dy: -18, textAnchor: "middle" },
  b: { dx: 0, dy: 34, textAnchor: "middle" },
} as const;

export function DeliveryMap() {
  const home = place(solapur);
  return (
    <svg className="map" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {towns.map((town) => {
        const p = place(town);
        return <path key={town.name} d={`M${home.x} ${home.y}Q${(home.x + p.x) / 2} ${Math.min(home.y, p.y) - 10} ${p.x} ${p.y}`} />;
      })}
      {towns.map((town) => {
        const p = place(town);
        return (
          <g key={town.name}>
            <circle cx={p.x} cy={p.y} r="6" />
            <text x={p.x} y={p.y} {...offsets[town.side]}>
              {town.name}
            </text>
          </g>
        );
      })}
      <image href="bhakri/poster.webp" x={home.x - 34} y={home.y - 34} width="68" height="68" />
      <text className="home" x={home.x} y={home.y + 62} textAnchor="middle">
        Solapur
      </text>
    </svg>
  );
}
