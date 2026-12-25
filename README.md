# rishikas.cv

Personal site of Namburi Rishika. Vite + TypeScript + JSX (Preact compat), GSAP, Lenis, raw WebGL2.

## Edit content
All text lives in `src/data.ts`.
- LinkedIn: set `profile.linkedin` to the full URL; the link appears once it is non-empty.
- Photo: put the file at `public/rishika.jpg` and set `profile.photo: '/rishika.jpg'`.
- Experience roles/dates left as `''` are hidden until filled in.

## Develop
    npm install
    npm run dev

## Deploy (Cloudflare Workers static assets)
    npm run build && npx wrangler deploy
