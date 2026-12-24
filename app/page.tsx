import { CartButton, CartProvider } from "@/components/cart";
import { DeliveryMap } from "@/components/delivery-map";
import { Hero } from "@/components/hero";
import { Shop } from "@/components/shop";
import { messages, phone, towns, whatsapp } from "@/lib/content";

const promises = [
  ["Handmade with care", "Prepared by hand in Solapur."],
  ["Hygiene with care", "Clean handling is a priority."],
  ["Retail and wholesale", "Ask us about bulk orders."],
];

export default function Home() {
  return (
    <CartProvider>
      <header className="site-head">
        <a className="brand" href="#home">
          <img src="images/mark.svg" alt="" width={48} height={48} />
          <span>
            <strong>Gharchi Bhakar</strong>
            <small>Shri Sadguru Gruh Udyog Samuh, Solapur</small>
          </span>
        </a>
        <nav aria-label="Main">
          <a href="#shop">Shop</a>
          <a href="#story">Our story</a>
          <a href="#wholesale">Wholesale</a>
          <a href="#delivery">Delivery</a>
          <a href={phone.href}>{phone.label}</a>
        </nav>
        <CartButton />
      </header>
      <main>
        <Hero />
        <ul className="promises">
          {promises.map(([title, text]) => (
            <li key={title}>
              <strong>{title}</strong>
              {text}
            </li>
          ))}
        </ul>
        <Shop />
        <section className="story" id="story">
          <figure>
            <img
              src="images/prasad-kore.webp"
              alt="Prasad Kore, founder of Shri Sadguru Gruh Udyog Samuh"
              width={840}
              height={1050}
              loading="lazy"
            />
            <figcaption>Prasad Kore, founder</figcaption>
          </figure>
          <div>
            <h2>Rooted in Solapur. Made to be shared.</h2>
            <p>
              Gharchi Bhakar, from Shri Sadguru Gruh Udyog Samuh, brings together the familiar tastes of Solapur: kadak bhakri,
              dry chutneys and traditional snacks. Founder Prasad Kore serves households and retail
              partners with handmade products and wholesale ordering options.
            </p>
            <p>
              For ingredients, allergen information, packing and availability, please contact us before
              placing an order.
            </p>
            <a className="button" href={phone.href}>
              Call Prasad on {phone.label}
            </a>
          </div>
        </section>
        <section className="wholesale" id="wholesale">
          <h2>Bring Solapur to your shelves.</h2>
          <div>
            <p>
              Our products are available at wholesale rates. Ask about bulk quantities and selling under
              your own brand. Packaging, order minimums and availability are confirmed directly.
            </p>
            <p>
              Tell us your product selection, approximate quantity and destination. We’ll confirm rates,
              packing and transport availability with you.
            </p>
            <a className="button gold" href={whatsapp(messages.wholesale)} target="_blank" rel="noreferrer">
              Send a wholesale enquiry on WhatsApp
            </a>
          </div>
        </section>
        <section className="delivery" id="delivery">
          <div>
            <h2>Across the region.</h2>
            <p>
              Transport service is available to {towns.slice(0, -1).map((t) => t.name).join(", ")} and{" "}
              {towns[towns.length - 1].name}. Confirm timing, availability and charges when placing your
              order.
            </p>
          </div>
          <DeliveryMap />
        </section>
        <section className="feedback">
          <h2>Have you tried us?</h2>
          <p>
            We’re collecting genuine customer feedback. Share your experience with Prasad and help other
            families discover these products.
          </p>
          <a className="button" href={whatsapp(messages.feedback)} target="_blank" rel="noreferrer">
            Share feedback on WhatsApp
          </a>
        </section>
      </main>
      <footer className="site-foot">
        <p>
          <strong>Gharchi Bhakar</strong>
          Made by Shri Sadguru Gruh Udyog Samuh in Solapur, Maharashtra. Retail and wholesale enquiries
          welcome.
        </p>
        <nav aria-label="Footer">
          <a href="#shop">All products</a>
          <a href="#wholesale">Wholesale orders</a>
          <a href="#delivery">Delivery locations</a>
          <a href={phone.href}>Call {phone.label}</a>
          <a href={whatsapp()} target="_blank" rel="noreferrer">
            WhatsApp us
          </a>
        </nav>
        <small>© {new Date().getFullYear()} Shri Sadguru Gruh Udyog Samuh</small>
      </footer>
    </CartProvider>
  );
}
