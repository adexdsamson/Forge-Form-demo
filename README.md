# Vellum — Forms, refined.

A polished, screenshot-ready demo built with **[@adexdsamson/forge](https://www.npmjs.com/package/@adexdsamson/forge)**, React, TypeScript, Vite, and Tailwind v4. *Vellum* is a fictional fintech brand — invented purely to showcase the library on a public marketplace.

## What's inside

Three end-to-end forms, each driven by a Zod schema and Forge's `useForge` + `<Forger>` API:

| | Showcase | What it demonstrates |
|---|---|---|
| **A** | `src/forms/SingleForm.tsx` | 8-field sign-up — text, email, phone w/ formatting, password w/ strength meter, country select, textarea, checkboxes. Inline blur validation, loading state, success card. |
| **B** | `src/forms/MultiStepForm.tsx` | 3-step wizard with stepper, **conditional fields** that appear for "business" accounts, per-step validation via `trigger()`, edit-from-review. The hero showcase. |
| **C** | `src/forms/PaymentForm.tsx` | Checkout with formatted card number, live brand detection (VISA/MC/AMEX), expiry/CVC, billing address, and a live card preview. |

Every form has a **demo bar** above it — `Fill valid` / `Trigger errors` / `Clear` (or `Personal preset` / `Business preset` on the wizard) — so you can hit the empty, filled, error, and success states in one click each.

## Design system

- **Type:** Instrument Serif (display, italic) + Geist (body) + Geist Mono (technical).
- **Palette:** Ivory `#FAFAF7`, ink `#0F0F0F`, moss accent for success states, rust for errors.
- **Motion:** Custom `cubic-bezier(0.23, 1, 0.32, 1)` ease-out, sub-300ms transitions, framer-motion for step/tab transitions.
- All inputs are `forwardRef` so Forge can attach refs cleanly. No `useEffect` for derived state — strength meters, brand detection, and formatted display all derive from value at render.

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # → dist/
npm run preview      # serve the production build
```

## Deploy to Netlify

A `netlify.toml` is already in the repo (publish=`dist`, build=`npm run build`, Node 20, SPA fallback).

### Option 1 — Drag & drop (fastest, ~30s)

```bash
npm run build
```

Then go to <https://app.netlify.com/drop> and drop the `dist/` folder. Done.

### Option 2 — Netlify CLI

```bash
npm install -g netlify-cli
netlify login
netlify deploy --build --prod
```

When prompted: publish directory = `dist`, build command = `npm run build`.

### Option 3 — Git-connected (recommended for iterating)

1. Push this repo to GitHub.
2. In Netlify dashboard → **Add new site → Import from Git** → pick the repo.
3. Netlify auto-detects `netlify.toml` — just confirm and deploy.

That's it. No env vars to set, no API keys, no backend.
