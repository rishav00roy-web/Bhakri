# Gharchi Bhakar

The website for Gharchi Bhakar, handmade kadak bhakri, chutneys and faral by Shri Sadguru Gruh Udyog Samuh in Solapur. Built with Next.js and Three.js.

```
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
```

- `lib/content.ts`: products, phone number, WhatsApp messages and delivery towns
- `components/bhakri-scene.ts`: the 3D bhakri, including the snap
- `tools/bake_bhakri.py`: makes the bhakri's textures and the wall (needs numpy, scipy and pillow)

Orders are sent as a WhatsApp message. The site has no server and no payments.
