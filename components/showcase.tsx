"use client";

import { useEffect, useRef, useState } from "react";
import { grains } from "@/lib/content";
import { BadgeShape, BadgeText } from "./badge";
import { useGrain } from "./grain";
import { Logo } from "./site-header";

const COUNT = grains.length;

/** Scrolling through this tall section rolls the five bhakris across, once round and back to the first. */
export function Showcase() {
  const { pick } = useGrain();
  const section = useRef<HTMLElement>(null);
  const badge = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLImageElement | null)[]>([]);
  const [current, setCurrent] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let at = -1;
    let request = 0;
    let last = 0;
    const step = (time: number) => {
      if (!section.current) return;
      const box = section.current.getBoundingClientRect();
      const target = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight))) * COUNT;
      const delta = Math.min((time - last) / 1000, 0.05);
      last = time;
      at = at < 0 || reducedMotion ? target : at + (target - at) * (1 - Math.exp(-delta * 7));
      items.current.forEach((item, i) => {
        if (!item) return;
        const d = ((((i - at + COUNT / 2) % COUNT) + COUNT) % COUNT) - COUNT / 2;
        item.style.visibility = Math.abs(d) < 1.8 ? "visible" : "hidden";
        item.style.transform =
          `translate(-50%, -50%) translate(${d * 56}vw, ${d * d * 7}vh) ` +
          `rotate(${d * 75}deg) scale(${1 - Math.min(Math.abs(d), 1.5) * 0.2})`;
      });
      badge.current!.style.setProperty("--turn", `${-at * 40}deg`);
      setCurrent(Math.round(at) % COUNT);
      setStarted(target > 0.15);
      request = requestAnimationFrame(step);
    };
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      if (entry.isIntersecting) request = requestAnimationFrame(step);
    });
    visible.observe(section.current!);
    return () => {
      cancelAnimationFrame(request);
      visible.disconnect();
    };
  }, []);

  const grain = grains[current];
  return (
    <section className="showcase" id="home" ref={section}>
      <h1 className="visually-hidden">Gharchi Bhakar, a site about bhakri</h1>
      <div className="stage">
        <Logo />
        <div className="badge" ref={badge}>
          <BadgeShape />
          <BadgeText phrases={["Patted by hand", "finished on fire"]} />
        </div>
        <div className="track">
          {grains.map((g, i) => (
            <img
              key={g.id}
              className="item"
              ref={(el) => void (items.current[i] = el)}
              src={`images/${g.id}.webp`}
              alt={i === 0 ? "A round, blistered bhakri with charred spots" : ""}
              width={1000}
              height={960}
            />
          ))}
        </div>
        <div className="caption" data-started={started}>
          <p aria-hidden={started}>Scroll to roll</p>
          <a href="#flours" tabIndex={started ? 0 : -1} aria-hidden={!started} onClick={() => pick(grain.id)}>
            {grain.name}
          </a>
        </div>
      </div>
    </section>
  );
}
