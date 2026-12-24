"use client";

import { useState } from "react";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { flours } from "@/lib/content";
import { Ear } from "./ear";
import { Reveal } from "./reveal";

const views = [
  ["pack", "In the pack"],
  ["heap", "As grain"],
  ["bread", "Off the fire"],
];

export function Range() {
  const [view, setView] = useState("pack");
  return (
    <section className="range" id="flours">
      <Reveal as="h2" className="title">
        Three grains
      </Reveal>
      <ul data-view={view}>
        {flours.map((f) => (
          <li key={f.id} className={`k-${f.id}`}>
            <div className="panel">
              <Ear id={f.id} className="ear-back" />
              {views.map(([v]) => (
                <img
                  key={v}
                  data-shown={v === view}
                  src={`images/${v}-${f.id}.webp`}
                  alt={v !== view ? "" : v === "heap" ? `A heap of ${f.grain.toLowerCase()}` : `${f.name} bhakri`}
                  width={1000}
                  height={1000}
                  loading="lazy"
                />
              ))}
            </div>
            <div className="range-name">
              <h3>{f.name}</h3>
              <p lang="mr">{f.marathi}</p>
            </div>
            <p>
              <strong>{f.grain}.</strong> {f.text}
            </p>
          </li>
        ))}
      </ul>
      <SegmentedControl className="switch" label="Show each bhakri" value={view} onChange={setView} size="lg">
        {views.map(([v, label]) => (
          <SegmentedControlItem key={v} value={v} label={label} />
        ))}
      </SegmentedControl>
    </section>
  );
}
