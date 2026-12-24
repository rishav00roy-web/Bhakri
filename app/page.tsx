import { Ear } from "@/components/ear";
import { Hero } from "@/components/hero";
import { Pat } from "@/components/pat";
import { Range } from "@/components/range";
import { Diamond, Reveal } from "@/components/reveal";
import { SiteHeader } from "@/components/site-header";
import { flours } from "@/lib/content";

/** Ears standing along the bottom of the field band: which grain, how tall (vw) and how far it leans. */
const crop = Array.from({ length: 17 }, (_, i) => ({
  id: flours[(i * 2 + (i % 5 === 0 ? 1 : 0)) % 3].id,
  tall: [19, 25, 21, 28, 17, 24, 20][i % 7],
  lean: [-4, 3, -2, 5, 1, -5, 2][i % 7],
}));

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />

        <section className="intro">
          <Reveal as="h2" className="title">
            Grain, water, fire
          </Reveal>
          <img
            className="table"
            src="images/table.webp"
            alt="Jowar, bajri and nachni bhakri in printed bands on a plum table, with heaps of each grain"
            width={2400}
            height={1100}
          />
          <Diamond />
          <Reveal className="lead">
            Bhakri is the flatbread of the Deccan. There is no yeast in it, and millet has no gluten to hold it together.
            Hot water and a pair of palms do that work.
          </Reveal>
          <Diamond />
        </section>

        <Range />
        <Pat />

        <section className="field">
          <Reveal as="h2" className="title">
            You can eat the dish
          </Reveal>
          <p>
            Farmers carried bhakri out at dawn, enough for breakfast and lunch. In the field it sometimes did the dish’s
            job too. The food sat on the bread, and the dish got eaten last.
          </p>
          <div className="crop" aria-hidden="true">
            {crop.map((c, i) => (
              <Ear key={i} id={c.id} style={{ height: `${c.tall}vw`, rotate: `${c.lean}deg` }} />
            ))}
          </div>
        </section>

        <section className="kadak" id="kadak">
          <Reveal as="h2" className="title">
            Soft or kadak
          </Reveal>
          <div className="pair">
            <figure className="k-jowar">
              <img src="images/fold.webp" alt="A soft bhakri folded in half" width={1300} height={1000} loading="lazy" />
              <figcaption>
                <h3>Soft bends</h3>
                <p>Straight off the flame, a bhakri folds without breaking. Eat it hot.</p>
              </figcaption>
            </figure>
            <figure className="k-bajri">
              <img src="images/snap.webp" alt="A crisp bhakri snapped in two, with crumbs" width={1300} height={1000} loading="lazy" />
              <figcaption>
                <h3>Kadak snaps</h3>
                <p>Cooked until the outside hardens, it turns crisp, and loud when you break it.</p>
              </figcaption>
            </figure>
          </div>
        </section>
      </main>
      <footer className="site-foot">
        <p className="foot-name">Gharchi Bhakar</p>
        <p className="foot-marathi" lang="mr">
          घरची भाकर
        </p>
        <nav aria-label="Footer">
          <a href="#home">Home</a>
          <a href="#flours">Three grains</a>
          <a href="#make">Pat one out</a>
          <a href="#kadak">Soft or kadak</a>
        </nav>
        <p>The packs are a design proposal. The pictures are computer-made, not photographs of the product.</p>
      </footer>
    </>
  );
}
