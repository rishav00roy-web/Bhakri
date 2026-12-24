"use client";

import { createContext, useContext, useState } from "react";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { grains } from "@/lib/content";
import { Reveal } from "./reveal";

const GrainContext = createContext<{ id: string; pick: (id: string) => void } | null>(null);

export function useGrain() {
  const grain = useContext(GrainContext);
  if (!grain) throw new Error("useGrain needs a GrainProvider above it");
  return grain;
}

/** Which bhakri is picked, shared by the opening slider and the picker. */
export function GrainProvider({ children }: { children: React.ReactNode }) {
  const [id, pick] = useState(grains[0].id);
  return <GrainContext value={{ id, pick }}>{children}</GrainContext>;
}

export function Grains() {
  const { id, pick } = useGrain();
  const grain = grains.find((g) => g.id === id)!;
  return (
    <section className="grains" id="flours">
      <Reveal as="h2" by="letter" className="title">
        Five flours
      </Reveal>
      <div className="plate">
        <div className="plate-name">
          <h3>{grain.name}</h3>
          <p lang="mr">{grain.marathi}</p>
        </div>
        <img
          key={grain.id}
          src={`images/${grain.id}.webp`}
          alt={`${grain.name}, a round ${grain.flour.toLowerCase()} flatbread with charred spots`}
          width={1000}
          height={960}
        />
        <div className="plate-text">
          <h4>{grain.flour}</h4>
          <p>{grain.text}</p>
        </div>
      </div>
      <SegmentedControl className="switch" label="Pick a flour" value={id} onChange={pick} size="lg">
        {grains.map((g) => (
          <SegmentedControlItem key={g.id} value={g.id} label={g.short} />
        ))}
      </SegmentedControl>
    </section>
  );
}
