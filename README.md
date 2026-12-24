# Gharchi Bhakar

The website for Gharchi Bhakar, handmade kadak bhakri, chutneys and faral by Shri Sadguru Gruh Udyog Samuh in Solapur. Built with Next.js and Three.js.

```
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
```

- `lib/content.ts`: products, phone number, WhatsApp messages and delivery towns
- `components/bhakri-scene.ts`: the 3D bhakri, including the snap
- `components/showcase.tsx`: the opening slider
- `tools/bake_bhakri.py`: makes the bhakri's textures (needs numpy, scipy and pillow)

Orders are sent as a WhatsApp message. The site has no server and no payments.

The layout and motion take their cue from agrumeafarm.it. All text, pictures and code here are Gharchi Bhakar's own.
