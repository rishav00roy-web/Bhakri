"use client";

import { useEffect, useRef, useState } from "react";
import type { BhakriScene } from "./bhakri-scene";

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const scene = useRef<BhakriScene | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    let gone = false;
    import("./bhakri-scene")
      .then(({ createBhakri }) => {
        if (gone || !canvas.current || !slot.current) return null;
        return createBhakri(canvas.current, slot.current, {
          reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
          onReady: () => !gone && setState("ready"),
          onBroken: (value) => !gone && setBroken(value),
        });
      })
      .then((made) => {
        if (gone) made?.dispose();
        else scene.current = made;
      })
      .catch(() => !gone && setState("failed"));
    return () => {
      gone = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <section className="hero" id="home" data-state={state}>
      <p className="hero-word" lang="mr" aria-hidden="true">
        <span>घरची</span>
        <span>भाकर</span>
      </p>
      <div className="hero-slot" ref={slot}>
        {/* Stands in until the 3D bhakri has loaded, and stays if WebGL is unavailable. */}
        <img src="bhakri/poster.webp" alt="A round, blistered kadak bhakri with charred spots" />
      </div>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="hero-copy">
        <h1>Tradition, made for your table.</h1>
        <p>
          Discover handmade kadak bhakri, bold dry chutneys and much-loved faral from Shri Sadguru
          Gruh Udyog Samuh.
        </p>
        <a className="button gold" href="#shop">
          Explore the collection
        </a>
      </div>
      {state === "ready" && (
        <button className="snap" type="button" disabled={broken} onClick={() => scene.current?.snap()}>
          {broken ? "That’s kadak." : "Tap the bhakri to snap it"}
        </button>
      )}
    </section>
  );
}
