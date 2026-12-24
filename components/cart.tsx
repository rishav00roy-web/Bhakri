"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { products, whatsapp, type Product } from "@/lib/content";

const STORAGE_KEY = "shri-sadguru-cart-v2";
const MAX = 999;
type Quantities = Record<string, number>;

type CartValue = {
  count: number;
  add: (product: Product, quantity?: number) => void;
  open: () => void;
};
const CartContext = createContext<CartValue | null>(null);

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart needs a CartProvider above it");
  return value;
}

function readSaved(): Quantities {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return Object.fromEntries(
      products
        .map(({ id }) => [id, saved?.[id]] as const)
        .filter(([, n]) => Number.isInteger(n) && n > 0)
        .map(([id, n]) => [id, Math.min(n, MAX)]),
    );
  } catch {
    return {}; // Storage is unavailable, so the cart lasts for this visit only.
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [quantities, setQuantities] = useState<Quantities>({});
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setQuantities(readSaved());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities));
    } catch {
      // The cart still works on this page.
    }
  }, [quantities, loaded]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2600);
    return () => clearTimeout(timer);
  }, [notice]);

  const setQuantity = useCallback((id: string, quantity: number) => {
    setQuantities(({ [id]: _, ...rest }) =>
      quantity > 0 ? { ...rest, [id]: Math.min(MAX, Math.floor(quantity)) } : rest,
    );
  }, []);

  const add = useCallback((product: Product, quantity = 1) => {
    setQuantities((q) => ({ ...q, [product.id]: Math.min(MAX, (q[product.id] ?? 0) + quantity) }));
    setNotice(`${product.name} added to your cart`);
  }, []);
  const open = useCallback(() => dialog.current?.showModal(), []);

  const lines = products.filter(({ id }) => quantities[id]);
  const count = Object.values(quantities).reduce((total, n) => total + n, 0);
  const value = useMemo(() => ({ count, add, open }), [count, add, open]);

  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const field = (name: string) => String(form.get(name) ?? "").trim();
    const message = [
      "Hello Prasad, I would like to enquire about an order from Gharchi Bhakar.",
      "",
      "Product selection:",
      ...lines.map(({ id, name }) => `• ${name} × ${quantities[id]}`),
      "",
      `Name: ${field("customer")}`,
      `Mobile: ${field("phone")}`,
      `Delivery city: ${field("city")}`,
      `PIN code: ${field("pin")}`,
      `Order type: ${field("kind")}`,
    ];
    if (field("notes")) message.push(`Notes: ${field("notes")}`);
    const link = document.createElement("a");
    Object.assign(link, { href: whatsapp(message.join("\n")), target: "_blank", rel: "noreferrer" });
    link.click();
  }

  return (
    <CartContext value={value}>
      {children}
      <p className="notice" role="status" data-show={Boolean(notice)}>
        {notice}
      </p>
      <dialog
        className="cart"
        ref={dialog}
        aria-labelledby="cart-title"
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      >
        <div className="cart-inner">
          <header>
            <h2 id="cart-title">Your cart</h2>
            <button className="close" type="button" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </header>
          {lines.length === 0 ? (
            <p>Your cart is empty. Add a bhakri or a chutney from the shop to start an order.</p>
          ) : (
            <>
              <p>Review your selection, then send an enquiry to confirm the order details.</p>
              <ul className="cart-lines">
                {lines.map(({ id, name, type }) => (
                  <li key={id}>
                    <span>
                      <strong>{name}</strong>
                      <small>{type}</small>
                    </span>
                    <span className="stepper">
                      <button
                        type="button"
                        aria-label={`Decrease ${name} quantity`}
                        disabled={quantities[id] <= 1}
                        onClick={() => setQuantity(id, quantities[id] - 1)}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={MAX}
                        value={quantities[id]}
                        aria-label={`${name} quantity`}
                        onChange={(event) => {
                          const n = event.target.valueAsNumber;
                          if (Number.isInteger(n) && n >= 1) setQuantity(id, n);
                        }}
                      />
                      <button
                        type="button"
                        aria-label={`Increase ${name} quantity`}
                        disabled={quantities[id] >= MAX}
                        onClick={() => setQuantity(id, quantities[id] + 1)}
                      >
                        +
                      </button>
                    </span>
                    <button
                      className="remove"
                      type="button"
                      aria-label={`Remove ${name}`}
                      onClick={() => setQuantity(id, 0)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
              <form onSubmit={send}>
                <h3>Order enquiry</h3>
                <label>
                  Full name
                  <input name="customer" autoComplete="name" required />
                </label>
                <label>
                  Mobile number
                  <input name="phone" type="tel" autoComplete="tel" required />
                </label>
                <label>
                  Delivery city
                  <input name="city" autoComplete="address-level2" required />
                </label>
                <label>
                  PIN code
                  <input name="pin" inputMode="numeric" pattern="[0-9]{6}" title="Six digits" autoComplete="postal-code" required />
                </label>
                <label className="wide">
                  Order type
                  <select name="kind">
                    <option>Retail</option>
                    <option>Wholesale</option>
                    <option>Private label</option>
                  </select>
                </label>
                <label className="wide">
                  Order notes
                  <textarea name="notes" rows={3} placeholder="Packing or transport requirements" />
                </label>
                <p className="wide">
                  Your request opens in WhatsApp. Prasad will confirm availability, order details and
                  transport.
                </p>
                <button className="button wide">Send order enquiry on WhatsApp</button>
              </form>
            </>
          )}
        </div>
      </dialog>
    </CartContext>
  );
}

export function CartButton() {
  const { count, open } = useCart();
  return (
    <button className="pill-pair" type="button" onClick={open} aria-label={`Open cart, ${count} items`}>
      <span className="pill">Cart</span>
      <span className="dot">{count}</span>
    </button>
  );
}
