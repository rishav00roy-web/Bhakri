"use client";

import { useRef, useState } from "react";
import { categories, products, type Category, type Product } from "@/lib/content";
import { useCart } from "./cart";

type Sort = "featured" | "az" | "za";

export function Shop() {
  const { add } = useCart();
  const [category, setCategory] = useState<Category | "all">("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("featured");
  const [viewed, setViewed] = useState<Product | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const needle = query.trim().toLocaleLowerCase();
  const found = products.filter(
    (p) =>
      (category === "all" || p.category === category) &&
      (!needle || `${p.name} ${p.category} ${p.type} ${p.description}`.toLocaleLowerCase().includes(needle)),
  );
  if (sort !== "featured") {
    found.sort((a, b) => a.name.localeCompare(b.name) * (sort === "az" ? 1 : -1));
  }
  // Shelves by collection, until the visitor asks for their own order.
  const shelves =
    sort === "featured" && !needle
      ? categories
          .map((c) => ({ ...c, items: found.filter((p) => p.category === c.id) }))
          .filter(({ items }) => items.length)
      : [{ id: "found", name: "", items: found }];

  function view(product: Product) {
    setViewed(product);
    dialog.current?.showModal();
  }

  return (
    <section className="shop" id="shop">
      <header className="shop-head">
        <h2>The Gharchi Bhakar range</h2>
        <p>
          Solapur staples for everyday meals, tea time and sharing. Product availability, pack options
          and order details are confirmed directly with Prasad.
        </p>
      </header>
      <div className="shop-tools">
        <div role="group" aria-label="Collection" className="filters">
          {[{ id: "all" as const, short: "All products" }, ...categories].map((c) => (
            <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>
              {c.short}
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search products"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
          <option value="featured">Featured</option>
          <option value="az">Name A to Z</option>
          <option value="za">Name Z to A</option>
        </select>
      </div>

      {found.length === 0 && (
        <p className="nothing">No products match that search. Try another name or browse all products.</p>
      )}
      {shelves.map((shelf) => (
        <div className="shelf" key={shelf.id} data-shelf={shelf.id}>
          {shelf.name && <h3>{shelf.name}</h3>}
          <ul>
            {shelf.items.map((product) => (
              <li key={product.id}>
                <button className="photo" type="button" onClick={() => view(product)} aria-label={`View ${product.name}`}>
                  <img
                    src={`images/${product.image}`}
                    alt={`${product.name}, serving inspiration`}
                    width={1200}
                    height={1200}
                    loading="lazy"
                  />
                </button>
                <h4>{product.name}</h4>
                <p>{product.description}</p>
                <button className="button" type="button" aria-label={`Add ${product.name} to cart`} onClick={() => add(product)}>
                  Add to cart
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="disclosure">
        Product pictures are AI-generated serving images. They illustrate each product style and are not
        photographs of Gharchi Bhakar packaging or current inventory. Please confirm product presentation,
        ingredients and allergen details with Prasad Kore before ordering.
      </p>

      <dialog
        className="quick"
        ref={dialog}
        aria-labelledby="quick-title"
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      >
        {viewed && (
          <div className="quick-inner" key={viewed.id}>
            <img src={`images/${viewed.image}`} alt={`${viewed.name}, serving inspiration`} width={1200} height={1200} />
            <div>
              <button className="close" type="button" onClick={() => dialog.current?.close()}>
                Close
              </button>
              <h2 id="quick-title">{viewed.name}</h2>
              <p className="kind">{viewed.type}</p>
              <p>{viewed.description}</p>
              <p>{viewed.serving}</p>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  add(viewed, Number(new FormData(event.currentTarget).get("quantity")));
                  dialog.current?.close();
                }}
              >
                <label>
                  Quantity
                  <input name="quantity" type="number" min={1} max={999} step={1} defaultValue={1} required />
                </label>
                <button className="button">Add to cart</button>
              </form>
              <small>
                Illustrative image. Confirm pack details, ingredients and allergen information with Prasad
                before ordering.
              </small>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
