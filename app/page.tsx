import { BadgeShape } from "@/components/badge";
import { GrainProvider, Grains } from "@/components/grain";
import { Pat } from "@/components/pat";
import { Diamond, Reveal } from "@/components/reveal";
import { Showcase } from "@/components/showcase";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <GrainProvider>
      <SiteHeader />
      <main>
        <Showcase />

        <section className="intro">
          <Reveal as="h2" by="letter" className="title">
            One round bread
          </Reveal>
          <Diamond />
          <Reveal className="lead">
            Bhakri is the flatbread of the Deccan. There is no yeast in it, and millet has no gluten to hold it together.
            Hot water and a pair of palms do that work.
          </Reveal>
          <Diamond />
        </section>

        <Grains />
        <Pat />

        <section className="field">
          <Reveal as="h2" by="letter" className="title">
            It was also the plate
          </Reveal>
          <p>
            Farmers carried bhakri out at dawn, enough for breakfast and lunch. In the field it sometimes did the
            plate’s job too. The food sat on the bread, and the plate got eaten last.
          </p>
        </section>

        <section className="kadak" id="kadak">
          <figure>
            <BadgeShape />
            <img
              src="images/kadak-bhakri.webp"
              alt="A dark, crisp bajri bhakri with heavy char, on a plate"
              width={1600}
              height={900}
              loading="lazy"
            />
          </figure>
          <div>
            <Reveal as="h2" by="letter" className="title">
              Soft or kadak
            </Reveal>
            <p>
              Eaten straight off the flame, a bhakri is soft enough to fold. Cooked until the outside hardens, it turns
              kadak: crisp, and loud when you break it.
            </p>
          </div>
        </section>
      </main>
      <footer className="site-foot">
        <p className="foot-name" lang="mr">
          घरची भाकर
        </p>
        <nav aria-label="Footer">
          <a href="#home">Home</a>
          <a href="#flours">Five flours</a>
          <a href="#make">Pat one out</a>
          <a href="#kadak">Kadak</a>
        </nav>
        <p>
          Gharchi Bhakar means bhakri from home. The pictures are AI-generated. Nachni, rice and maize are the jowar
          picture, recoloured.
        </p>
      </footer>
    </GrainProvider>
  );
}
