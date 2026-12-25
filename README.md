# rishikas.cv

Personal site of Namburi Rishika: one glass bead on a wire, followed down through ten toy stations as you scroll.

Vite + TypeScript, three.js (lazy-loaded), Lenis. No framework: the page is prerendered from `src/data.ts` at build time, so all content is plain HTML.

## Edit content
All text lives in `src/data.ts` (the 3D signs and flags read from it too).
- LinkedIn: set `profile.linkedin` to the full URL; the link appears once it is non-empty.
- Photo: put the file at `public/rishika.jpg` and set `profile.photo: '/rishika.jpg'`; it replaces the NR badge.
- Experience roles/dates left as `''` are hidden until filled in.

## Where things are
- `src/chapters.ts`: chapter order, colours, text side, scroll length
- `src/render.ts`: HTML for every chapter
- `src/stations.ts`: the 3D contraption for each chapter
- `src/world.ts`: wire, bead, camera, render loop
- `src/main.ts`: loader, scroll state, DOM effects

Visitors with reduced motion or no WebGL get a static page with the same content. Preview it with `?still`.

## Develop
    npm install
    npm run dev

## Deploy (Cloudflare Workers static assets)
    npm run build && npx wrangler deploy
