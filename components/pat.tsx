"use client";

import { useState } from "react";
import { steps } from "@/lib/content";
import { BadgeShape } from "./badge";
import { Reveal } from "./reveal";

/** dough-0 is the ball, dough-6 the flat round, dough-7 the cooked bhakri. */
const FLAT = 6;
const COOKED = 7;
const step = (frame: number) => (frame === COOKED ? 3 : frame === FLAT ? 2 : frame > 0 ? 1 : 0);

export function Pat() {
  const [frame, setFrame] = useState(0);
  const label = ["Pat the dough", "Pat again", "Put it on the fire", "Make another"][
    frame === COOKED ? 3 : frame === FLAT ? 2 : frame ? 1 : 0
  ];
  return (
    <section className="make" id="make">
      <Reveal as="h2" className="title">
        Pat one out
      </Reveal>
      <div className="board">
        <button className="dough" type="button" onClick={() => setFrame((frame + 1) % (COOKED + 1))} data-frame={frame}>
          <BadgeShape />
          <span className="round" key={frame} style={{ "--turn": `${frame * 40}deg` } as React.CSSProperties}>
            {Array.from({ length: COOKED + 1 }, (_, i) => (
              <img key={i} data-shown={i === frame} src={`images/dough-${i}.webp`} alt="" width={850} height={850} />
            ))}
          </span>
          <span className="pat-label">{label}</span>
        </button>
        <ol>
          {steps.map(([name, text], i) => (
            <li key={name} aria-current={i === step(frame) ? "step" : undefined}>
              <h3>{name}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
      <p className="visually-hidden" role="status">
        {frame === COOKED ? "The bhakri is cooked." : frame === FLAT ? "The dough is flat and ready for the fire." : ""}
      </p>
    </section>
  );
}
