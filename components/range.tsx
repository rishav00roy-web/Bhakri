"use client";

import { useEffect, useRef, useState } from "react";
import { categories, products } from "@/lib/content";
import { useCart } from "./cart";
import { useProductView } from "./product-view";
import { Reveal } from "./reveal";

export function Range() {
  const { add } = useCart();
  const view = useProductView();
  const shelves = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>(categories[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    shelves.current!.querySelectorAll("section").forEach((shelf) => observer.observe(shelf));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="shelves" ref={shelves}>
      {categories.map((category) => (
        <section className="shelf" id={category.id} key={category.id}>
          <Reveal as="h2" by="letter">
            {category.name}
          </Reveal>
          <ul>
            {products
              .filter((p) => p.category === category.id)
              .map((product) => (
                <li key={product.id}>
                  <button className="panel" type="button" onClick={() => view(product)} aria-label={`View ${product.name}`}>
                    <img src={`images/cut-${product.image}.webp`} alt="" loading="lazy" />
                  </button>
                  <div>
                    <h3>{product.name}</h3>
                    <p>{product.type}</p>
                  </div>
                  <button
                    className="dot plus"
                    type="button"
                    aria-label={`Add ${product.name} to cart`}
                    onClick={() => add(product)}
                  />
                </li>
              ))}
          </ul>
        </section>
      ))}
      <nav className="switch" aria-label="Collections">
        {categories.map((category) => (
          <a key={category.id} href={`#${category.id}`} aria-current={active === category.id || undefined}>
            {category.short}
          </a>
        ))}
      </nav>
    </div>
  );
}
