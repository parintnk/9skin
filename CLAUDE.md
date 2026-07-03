# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

9skin (玖膚) — a marketing/landing page for a Taiwanese skincare brand (two studios: Taipei 松江南京, Kaohsiung 巨蛋). Single-page Next.js app with full-screen sections; content is Traditional Chinese (zh-TW) and editable through a Supabase-backed admin CMS.

## Commands

- `npm run dev` — start dev server (localhost:3000)
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm test` — run Playwright tests (auto-starts dev server if needed)
- `npm run test:update` — update Playwright snapshots
- `npx playwright test tests/s12.spec.ts` — run a single test file
- `npm run seed` — seed Supabase `sections` table from defaults (needs `.env.local`)

## Architecture

- **Next.js 16** with App Router, **React 19**, **Tailwind CSS v4**, **TypeScript**, **Supabase** (content CMS)
- Font: Noto Serif TC (loaded via `next/font/google` in `layout.tsx`)
- Icons: `react-icons` (Simple Icons `Si*`)

### File structure

- `app/page.tsx` — the landing page (server component; fetches published CMS content, ISR 60s)
- `app/_landing/LandingClient.tsx` — client shell composing all sections; `app/_landing/components/` — one component per section (`Section1Hero` … `Section13Environment`, `Footer`, `SectionNav`, `Lightbox`)
- `lib/content/` — CMS layer: `types.ts`, `schema.ts` (zod), `defaults.ts` (fallback content), `get.ts` (Supabase fetch)
- `app/admin/` — content editor (noindexed); `app/preview/page.tsx` — draft preview rendered in the admin iframe (noindexed)
- `app/layout.tsx` — site metadata, OG tags, JSON-LD (BeautySalon); `app/robots.ts`, `app/sitemap.xml/route.ts`, `public/llms.txt` — SEO/AI-crawler surface
- `app/globals.css` — CSS variables (brand colors), Tailwind v4 import, custom animations (marquee, scroll-reveal, pop-in)
- `public/img/` — all images, organized by page number (e.g., `Page 2-1.png`); `_`-suffixed files are unused originals

### Design system (CSS variables in globals.css)

- `--brand-cream` (#D8D2C4) — main background
- `--brand-dark` (#38322A) — primary text
- `--brand-muted` / `--brand-gold` (#7A7264) — accent/muted text
- `--brand-light` (#E0DAD0) — card/section backgrounds
- `--brand-lighter` (#EAE5DC) — alternate section backgrounds
- `--brand-footer` (#404338) — dark footer background
- `--brand-footer-text` (#C5BAB0) — footer text

### Section architecture

Each section component receives its content slice as a `data` prop (`AllContent` keys like `s1_hero`, `s6_skin_care`). Sections use `<section>` tags with IDs (`s1`, `s5`, `s6`, etc.); navigation comes from the `nav` content section.

Key patterns:
- **Scroll reveal**: elements use `data-reveal` attributes (`"left"`, `"right"`, `"fade"`, `"pop"`) with `data-reveal-delay` for staggered animations, activated by IntersectionObserver
- **Mobile/Desktop variants**: many sections have separate desktop (`hidden lg:flex`) and mobile (`lg:hidden`) layouts
- **Marquee animations**: KOL review section uses CSS-driven infinite scroll with drag-to-pause

### Testing

Playwright visual regression tests in `tests/`. Tests run against Chrome only, viewport 1280×900. The dev server is auto-started by Playwright config.
