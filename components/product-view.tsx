"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { categories, type Product } from "@/lib/content";
import { BadgeShape } from "./badge";
import { useCart } from "./cart";
import { Diamond } from "./reveal";

const ViewContext = createContext<((product: Product) => void) | null>(null);

export function useProductView() {
  const view = useContext(ViewContext);
  if (!view) throw new Error("useProductView needs a ProductViewProvider above it");
  return view;
}

/** The full-screen page for one product. */
export function ProductViewProvider({ children }: { children: React.ReactNode }) {
  const { add } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const view = useCallback((next: Product) => {
    setProduct(next);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }, []);
  const close = () => dialog.current?.close();

  return (
    <ViewContext value={view}>
      {children}
      <dialog className="product" ref={dialog} aria-labelledby="product-title">
        {product && (
          <div key={product.id}>
            <button className="pill-pair product-close" type="button" onClick={close}>
              <span className="pill">Close</span>
              <span className="dot cross" aria-hidden="true" />
            </button>
            <p className="product-kind">{categories.find((c) => c.id === product.category)?.name}</p>
            <h2 id="product-title">{product.name}</h2>
            <div className="product-picture">
              <BadgeShape />
              <img src={`images/cut-${product.image}.webp`} alt={`${product.name}, serving inspiration`} />
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                add(product, Number(new FormData(event.currentTarget).get("quantity")));
                close();
              }}
            >
              <label>
                Quantity
                <input name="quantity" type="number" min={1} max={999} step={1} defaultValue={1} required />
              </label>
              <button className="button">Add to cart</button>
            </form>
            <Diamond />
            <p className="lead">{product.description}</p>
            <p className="lead">{product.serving}</p>
            <Diamond />
            <p className="note">
              {product.type}. Illustrative AI-generated image. Confirm pack details, ingredients and allergen
              information with Prasad before ordering.
            </p>
          </div>
        )}
      </dialog>
    </ViewContext>
  );
}
