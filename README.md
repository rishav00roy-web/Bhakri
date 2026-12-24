# Gharchi Bhakar

Brand site for Gharchi Bhakar bhakri. Next.js static export, plain CSS, one Astryx component.

```
npm install
npm run dev     # http://localhost:3000
npm run build   # static site in out/
```

- `components/hero.tsx`: the opening. Drag or use the buttons; page scrolling is never intercepted.
- `components/range.tsx`: three grains, each shown as pack, grain or bread (Astryx SegmentedControl).
- `components/pat.tsx`: pat the dough out, then cook it.
- `lib/content.ts`: the words for the grains and steps.
- `tools/`: scripts that drew the labels and rendered the pictures (Blender's `bpy`). They hold paths from the machine they ran on.

## Heading font

Headings use Mahaputra by Putracetol Studio. The copy supplied is licensed for personal use only, so the file is not in this
repository. Put it at `public/fonts/mahaputra.woff2`; without it headings fall back to Belleza. Buy the commercial licence
from putracetol.com before the site goes public. The font is Latin only, so Marathi is set in Anek Devanagari.

The packs are a design proposal, and all pictures are computer-made.
