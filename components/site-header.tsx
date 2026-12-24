"use client";

import { useRef } from "react";
import { messages, phone, whatsapp } from "@/lib/content";
import { CartButton } from "./cart";

const main = [
  ["Home", "#home"],
  ["The range", "#range"],
  ["Our story", "#story"],
  ["Wholesale", "#wholesale"],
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
      <svg viewBox="15 11 34 41" aria-hidden="true">
        <path d="M19 40h26M22 44q10 9 20 0M32 36V19m0 10q-9-1-9-9 7 1 9 9m0 4q9-1 9-9-7 1-9 9" />
        <circle cx="32" cy="14.5" r="1.7" />
      </svg>
      <strong lang="mr">घरची भाकर</strong>
      <span>Gharchi Bhakar</span>
    </a>
  );
}

export function SiteHeader() {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  return (
    <>
      <header className="site-head">
        <CartButton />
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
          <p>
            <a href="#delivery" onClick={close}>
              Delivery
            </a>
            <a href={phone.href}>{phone.label}</a>
            <a href={whatsapp(messages.feedback)} target="_blank" rel="noreferrer">
              Share feedback
            </a>
          </p>
        </nav>
      </dialog>
    </>
  );
}
