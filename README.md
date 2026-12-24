# Gharchi Bhakar

A one-page site about bhakri, the hand-patted flatbread of the Deccan. Next.js static export, plain CSS.

```
npm install
npm run dev     # http://localhost:3000
npm run build   # static site in out/
```

- `components/showcase.tsx`: five bhakris roll across as you scroll.
- `components/grain.tsx`: the flour picker, built on Astryx's SegmentedControl.
- `components/pat.tsx`: pat the dough out, then cook it.
- `lib/content.ts`: the words for the five flours and four steps.
- `tools/cut_bhakris.py`: makes the cut-outs. Nachni, rice and maize are recoloured from the jowar picture.

The pictures are AI-generated. The layout and motion follow agrumeafarm.it. The earlier 3D bhakri is in the git history.
