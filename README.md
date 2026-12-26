# rishikas.cv

Personal site of Namburi Rishika: one glass bead on a wire, followed down through ten toy stations as you scroll.

Vite + TypeScript, three.js (lazy-loaded), Lenis. No framework: the page is prerendered from `src/data.ts` at build time, so all content is plain HTML.

## Edit content
All text lives in `src/data.ts` (the 3D signs and flags read from it too).
- LinkedIn: set `profile.linkedin` to the full URL; the link appears once it is non-empty.
- Photo: put the file at `public/rishika.jpg` and set `profile.photo: '/rishika.jpg'`; it replaces the NR badge.
- Experience roles/dates left as `''` are hidden until filled in.
- Win photos: `public/wins/<slug>-<width>.webp`; each win in `hackathons.list` names its sizes, alt text, card rows and story.
  Stories carry `storyDraft: true` until you have read and approved them.
- Project cards ("How it works"): `what`, `how` and `uses` on each project, taken from that project's README.
- Solo projects (`team: false`) each get a crate in the "Built solo" scene, in the same order. Adding one means adding a colour, a position and a prize to `solo()` in `src/stations.ts`. There are five: News Intelligence, Evidence Travel Planner, MediZen, Product Manager, Engagement Invitation.

## Where things are
- `src/chapters.ts`: chapter order, colours, text side, scroll length
- `src/render.ts`: HTML for every chapter
- `src/stations.ts`: the 3D contraption for each chapter
- `src/world.ts`: wire, bead, camera, render loop
- `src/main.ts`: loader, scroll state, DOM effects, story cards, phone sheet and bar
- `src/feel.ts`: haptics, tilt and shake for touch devices (all optional, with an off switch in the menu)

Every card has its own link, for example `/#win-paranox` or `/#work-geosick`.

Visitors with reduced motion or no WebGL get a static page with the same content. Preview it with `?still`.

## Develop
    npm install
    npm run dev

## Deploy (Cloudflare Workers static assets)
    npm run build && npx wrangler deploy
