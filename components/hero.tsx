"use client";

import { useEffect, useRef, useState } from "react";
import { flours } from "@/lib/content";
import { BadgeShape, BadgeText } from "./badge";
import { Logo } from "./site-header";

const COUNT = flours.length;
const wrap = (n: number) => ((n % COUNT) + COUNT) % COUNT;

/** One screen tall. The packs roll past when you drag them or use the buttons; the page itself scrolls as normal. */
export function Hero() {
  const items = useRef<(HTMLImageElement | null)[]>([]);
  const badge = useRef<HTMLDivElement>(null);
  const motion = useRef({ at: 0, target: 0, frame: 0, last: 0, dragFrom: null as number | null, dragAt: 0 });
  const [current, setCurrent] = useState(0);

  const place = () => {
    const { at } = motion.current;
    items.current.forEach((item, i) => {
      if (!item) return;
      const d = wrap(i - at + COUNT / 2) - COUNT / 2;
      item.style.transform =
        `translate(-50%, -50%) translate(${d * 57}vw, ${d * d * -9}vh) ` +
        `rotate(${d * 38}deg) scale(${1 - Math.min(Math.abs(d), 1.5) * 0.3})`;
    });
    badge.current?.style.setProperty("--turn", `${-at * 51.4}deg`);
  };

  const run = () => {
    const m = motion.current;
    cancelAnimationFrame(m.frame);
    m.last = performance.now();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = (time: number) => {
      const delta = Math.min((time - m.last) / 1000, 0.05);
      m.last = time;
      m.at += (m.target - m.at) * (still ? 1 : 1 - Math.exp(-delta * 6));
      if (Math.abs(m.target - m.at) < 0.0005) m.at = m.target;
      place();
      if (m.at !== m.target || m.dragFrom !== null) m.frame = requestAnimationFrame(step);
    };
    m.frame = requestAnimationFrame(step);
  };

  useEffect(() => {
    place();
    const m = motion.current;
    return () => cancelAnimationFrame(m.frame);
  }, []);

  const move = (by: number) => {
    const m = motion.current;
    m.target = Math.round(m.target) + by;
    setCurrent(wrap(m.target));
    run();
  };
  /** Goes the short way round. */
  const show = (i: number) => move(wrap(i - current + 1) - 1);

  const release = () => {
    const m = motion.current;
    if (m.dragFrom === null) return;
    m.dragFrom = null;
    const pulled = m.target - m.dragAt;
    m.target = m.dragAt + (Math.abs(pulled) > 0.12 ? Math.sign(pulled) : 0);
    setCurrent(wrap(m.target));
    run();
  };

  const flour = flours[current];
  return (
    <section className={`hero k-${flour.id}`} id="home" aria-roledescription="carousel" aria-label="Gharchi Bhakar packs">
      <Logo />
      <div className="badge" ref={badge}>
        <BadgeShape />
        <BadgeText phrases={["Gharchi Bhakar", "bhakri from home"]} />
      </div>
      <div
        className="track"
        onPointerDown={(event) => {
          if (event.button) return;
          const m = motion.current;
          event.currentTarget.setPointerCapture(event.pointerId);
          m.dragFrom = event.clientX;
          m.dragAt = m.target;
          run();
        }}
        onPointerMove={(event) => {
          const m = motion.current;
          if (m.dragFrom !== null) m.target = m.dragAt - (event.clientX - m.dragFrom) / (innerWidth * 0.54);
        }}
        onPointerUp={release}
        onPointerCancel={release}
      >
        {flours.map((f, i) => (
          <img
            key={f.id}
            ref={(el) => void (items.current[i] = el)}
            src={`images/pack-${f.id}.webp`}
            alt={i === current ? `A stack of ${f.name.toLowerCase()} bhakri in a printed Gharchi Bhakar band` : ""}
            width={1300}
            height={1300}
            fetchPriority={i === 0 ? "high" : undefined}
            draggable={false}
          />
        ))}
      </div>
      <h1>Bhakri, the way it is at home</h1>
      <div className="hero-side">
        <div aria-live="polite">
          <h2 key={flour.id}>{flour.name}</h2>
          <p lang="mr">{flour.marathi}</p>
        </div>
        <div className="arrows">
          <button className="dot back" type="button" aria-label="Previous bhakri" onClick={() => move(-1)} />
          <button className="dot next" type="button" aria-label="Next bhakri" onClick={() => move(1)} />
        </div>
      </div>
      <div className="picks">
        {flours.map((f, i) => (
          <button key={f.id} type="button" aria-pressed={i === current} onClick={() => show(i)}>
            {f.name}
          </button>
        ))}
      </div>
    </section>
  );
}
