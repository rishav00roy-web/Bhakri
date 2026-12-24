"use client";

import { useEffect, useRef, useState } from "react";
import { products } from "@/lib/content";
import { BadgeShape, BadgeText } from "./badge";
import type { BhakriScene } from "./bhakri-scene";
import { useProductView } from "./product-view";
import { Logo } from "./site-header";

// The first product is the 3D bhakri. The rest are cut-out photos that slide past it.
const TILT = [0, -12, 9, -8, 12, -6, 10, -14, 8];
const COUNT = products.length;

export function Showcase() {
  const view = useProductView();
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const badge = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLElement | null)[]>([]);
  const scene = useRef<BhakriScene | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [broken, setBroken] = useState(false);
  const [current, setCurrent] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gone = false;
    import("./bhakri-scene")
      .then(({ createBhakri }) => {
        if (gone || !canvas.current || !slot.current) return null;
        return createBhakri(canvas.current, slot.current, {
          reducedMotion,
          onReady: () => !gone && setState("ready"),
          onBroken: (value) => !gone && setBroken(value),
        });
      })
      .then((made) => {
        if (gone) made?.dispose();
        else scene.current = made;
      })
      .catch(() => !gone && setState("failed"));

    // Scrolling through the tall section walks the products across, once round and back to the bhakri.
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
          `translate(-50%, -50%) translate(${d * 50}vw, ${d * d * 5}vh) ` +
          `rotate(${i === 0 ? 0 : TILT[i] + d * 14}deg) scale(${1 - Math.min(Math.abs(d), 1.5) * 0.14})`;
        if (i === 0) scene.current?.travel(d);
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
      gone = true;
      cancelAnimationFrame(request);
      visible.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  const product = products[current];
  return (
    <section className="showcase" id="home" ref={section} data-state={state}>
      <h1 className="visually-hidden">Gharchi Bhakar: tradition, made for your table</h1>
      <div className="stage">
        <Logo />
        <div className="badge" ref={badge}>
          <BadgeShape />
          <BadgeText phrases={["Tradition", "made for your table"]} />
        </div>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="track">
          {products.map((p, i) =>
            i === 0 ? (
              <div key={p.id} className="item bhakri-slot" ref={(el) => void (items.current[i] = el)}>
                <div ref={slot}>
                  {/* Stands in until the 3D bhakri has loaded, and stays if WebGL is unavailable. */}
                  <img src="bhakri/poster.webp" alt="A round, blistered kadak bhakri with charred spots" />
                </div>
              </div>
            ) : (
              <button
                key={p.id}
                className="item"
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                ref={(el) => void (items.current[i] = el)}
                onClick={() => view(p)}
              >
                <img src={`images/cut-${p.image}.webp`} alt="" />
              </button>
            ),
          )}
        </div>
        <div className="caption" data-started={started}>
          <p aria-hidden={started}>Scroll to discover</p>
          <button type="button" tabIndex={started ? 0 : -1} aria-hidden={!started} onClick={() => view(product)}>
            {product.name}
          </button>
        </div>
        {state === "ready" && current === 0 && (
          <button className="snap" type="button" disabled={broken} onClick={() => scene.current?.snap()}>
            {broken ? "That’s kadak!" : "Tap the bhakri to snap it"}
          </button>
        )}
      </div>
    </section>
  );
}
