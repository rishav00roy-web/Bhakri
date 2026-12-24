"use client";

import { useState } from "react";
import { steps } from "@/lib/content";
import { BadgeShape } from "./badge";
import { Reveal } from "./reveal";

const PATS = 7;

/** Pat a ball of dough out by hand, then cook it. */
export function Pat() {
  const [pats, setPats] = useState(0);
  const [cooked, setCooked] = useState(false);
  const flat = pats === PATS;
  const step = cooked ? 3 : flat ? 2 : pats > 0 ? 1 : 0;

  const press = () => {
    if (cooked) {
      setCooked(false);
      setPats(0);
    } else if (flat) setCooked(true);
    else setPats(pats + 1);
  };

  return (
    <section className="make" id="make">
      <Reveal as="h2" by="letter" className="title">
        Pat one out
      </Reveal>
      <div className="board">
        <button
          className="dough"
          type="button"
          onClick={press}
          data-cooked={cooked}
          style={{ "--size": 0.34 + (pats / PATS) * 0.66, "--spin": `${pats * 47}deg`, "--ball": 1 - pats / PATS } as React.CSSProperties}
        >
          <BadgeShape />
          <span className="round" key={pats}>
            <img src="images/dough.webp" alt="" width={1000} height={960} />
            <img className="done" src="images/jowar.webp" alt="" width={1000} height={960} />
          </span>
          <span className="pat-label">{cooked ? "Make another" : flat ? "Put it on the fire" : pats ? "Pat again" : "Pat the dough"}</span>
        </button>
        <ol>
          {steps.map(([name, text], i) => (
            <li key={name} aria-current={i === step ? "step" : undefined}>
              <h3>{name}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
      <p className="visually-hidden" role="status">
        {cooked ? "The bhakri is cooked." : flat ? "The dough is flat and ready for the fire." : ""}
      </p>
    </section>
  );
}
