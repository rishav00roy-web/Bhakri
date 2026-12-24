"use client";

import { useRef } from "react";

const main = [
  ["Home", "#home"],
  ["Three grains", "#flours"],
  ["Pat one out", "#make"],
  ["Soft or kadak", "#kadak"],
];

function Roll({ children }: { children: string }) {
  return (
    <span className="roll" aria-label={children}>
      {[...children].map((letter, i) => (
        <span key={i} aria-hidden="true" data-letter={letter} style={{ "--n": i } as React.CSSProperties}>
          {letter}
        </span>
      ))}
    </span>
  );
}

export function Logo() {
  return (
    <a className="logo" href="#home" aria-label="Gharchi Bhakar, home">
      <strong>Gharchi Bhakar</strong>
      <span lang="mr">घरची भाकर</span>
    </a>
  );
}

export function SiteHeader() {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  return (
    <>
      <header className="site-head">
        <a className="pill-pair" href="#flours">
          <span className="pill">
            <Roll>The grains</Roll>
          </span>
          <span className="dot down" aria-hidden="true" />
        </a>
        <button className="pill-pair" type="button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          <span className="pill">
            <Roll>Menu</Roll>
          </span>
          <span className="dot spark" aria-hidden="true" />
        </button>
      </header>
      <dialog className="menu" ref={menu} aria-label="Menu">
        <button className="pill-pair menu-close" type="button" onClick={close}>
          <span className="pill">Close</span>
          <span className="dot cross" aria-hidden="true" />
        </button>
        <nav aria-label="Main">
          <ul>
            {main.map(([name, href]) => (
              <li key={href}>
                <a href={href} onClick={close}>
                  <Roll>{name}</Roll>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </>
  );
}
