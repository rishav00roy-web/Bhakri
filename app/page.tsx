import { BadgeShape } from "@/components/badge";
import { CartProvider } from "@/components/cart";
import { DeliveryMap } from "@/components/delivery-map";
import { ProductViewProvider } from "@/components/product-view";
import { Range } from "@/components/range";
import { Diamond, Reveal } from "@/components/reveal";
import { Showcase } from "@/components/showcase";
import { SiteHeader } from "@/components/site-header";
import { messages, phone, towns, whatsapp } from "@/lib/content";

const promises = [
  ["Handmade with care", "Prepared by hand in Solapur."],
  ["Hygiene with care", "Clean handling is a priority."],
  ["Retail and wholesale", "Ask us about bulk orders."],
];
const townList = `${towns.slice(0, -1).map((t) => t.name).join(", ")} and ${towns[towns.length - 1].name}`;

export default function Home() {
  return (
    <CartProvider>
      <ProductViewProvider>
        <SiteHeader />
        <main>
          <Showcase />

          <section className="intro" id="range">
            <Reveal as="h2" by="letter" className="title">
              The range
            </Reveal>
            <img
              className="wide-photo"
              src="images/range.webp"
              alt="Bajrichi Kadak Bhakri on a plate, serving inspiration"
              width={1600}
              height={900}
              loading="lazy"
            />
            <Diamond />
            <Reveal className="lead">
              Discover handmade kadak bhakri, bold dry chutneys and much-loved faral. Solapur staples for everyday
              meals, tea time and sharing.
            </Reveal>
            <Diamond />
          </section>
          <Range />
          <p className="note">
            Product pictures are AI-generated serving images. They illustrate each product style and are not photographs
            of Gharchi Bhakar packaging or current inventory. Product availability, pack options, ingredients and
            allergen details are confirmed directly with Prasad.
          </p>

          <section className="story" id="story">
            <Reveal as="h2" by="letter" className="title">
              Rooted in Solapur
            </Reveal>
            <Diamond />
            <Reveal className="lead">
              Gharchi Bhakar, from Shri Sadguru Gruh Udyog Samuh, brings together the familiar tastes of Solapur: kadak
              bhakri, dry chutneys and traditional snacks.
            </Reveal>
            <Diamond />
            <div className="founder">
              <figure>
                <BadgeShape />
                <img
                  src="images/prasad-kore.webp"
                  alt="Prasad Kore, founder of Shri Sadguru Gruh Udyog Samuh"
                  width={840}
                  height={1050}
                  loading="lazy"
                />
              </figure>
              <div>
                <h3>Prasad Kore, founder</h3>
                <p>
                  Prasad serves households and retail partners with handmade products and wholesale ordering options. For
                  ingredients, allergen information, packing and availability, please contact us before placing an order.
                </p>
                <a className="button" href={phone.href}>
                  Call {phone.label}
                </a>
                <dl>
                  {promises.map(([title, text]) => (
                    <div key={title}>
                      <dt>{title}</dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          <section className="wholesale" id="wholesale">
            <Reveal as="h2" by="letter" className="title">
              Bring Solapur to your shelves
            </Reveal>
            <p>
              Our products are available at wholesale rates. Ask about bulk quantities and selling under your own brand.
              Tell us your product selection, approximate quantity and destination, and we’ll confirm rates, packing and
              transport availability with you.
            </p>
            <a className="button" href={whatsapp(messages.wholesale)} target="_blank" rel="noreferrer">
              Send a wholesale enquiry on WhatsApp
            </a>
          </section>

          <section className="delivery" id="delivery">
            <Reveal as="h2" by="letter" className="title">
              Across the region
            </Reveal>
            <DeliveryMap />
            <p>
              Transport service is available to {townList}. Confirm timing, availability and charges when placing your
              order.
            </p>
          </section>
        </main>
        <footer className="site-foot">
          <div>
            <h2>© {new Date().getFullYear()} Gharchi Bhakar</h2>
            <p>
              Shri Sadguru Gruh Udyog Samuh
              <br />
              Solapur, Maharashtra
            </p>
          </div>
          <nav aria-label="Footer">
            <a href="#home">Home</a>
            <a href="#range">The range</a>
            <a href="#story">Our story</a>
            <a href="#wholesale">Wholesale orders</a>
            <a href="#delivery">Delivery locations</a>
          </nav>
          <div>
            <h2>Order or ask</h2>
            <p>
              <a href={phone.href}>{phone.label}</a>
              <br />
              <a href={whatsapp()} target="_blank" rel="noreferrer">
                WhatsApp us
              </a>
            </p>
          </div>
          <div className="ask">
            <p>
              Have you tried us? We’re collecting genuine customer feedback. Share your experience with Prasad and help
              other families discover these products.
            </p>
            <a href={whatsapp(messages.feedback)} target="_blank" rel="noreferrer">
              Share feedback on WhatsApp
            </a>
          </div>
        </footer>
      </ProductViewProvider>
    </CartProvider>
  );
}
