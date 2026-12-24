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

Headings use Mahaputra by Putracetol Studio (`public/fonts/mahaputra.woff2`), Latin only, so Marathi is set in Anek Devanagari.
The font is covered by its own licence from the maker, not by this repository.

The packs are a design proposal, and all pictures are computer-made.
