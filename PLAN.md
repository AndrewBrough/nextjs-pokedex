# Pokédex — Project Plan

_Status: plan complete, awaiting sign-off. Nothing below is built yet._

## 1. Summary

A Pokédex web app built with Next.js on top of the public [PokeAPI](https://pokeapi.co/).

Confirmed from the initial brief:
- Platform: web
- Stack: Next.js (latest, **App Router**), React, TypeScript, Tailwind CSS
- Root page (`/`) is a searchable list of Pokémon
- Skeleton pages for **Settings** and **Pokémon details** (opened by clicking a Pokémon)
- PokeAPI rate limits are a hard constraint: aggressive caching, never re-fetch when cached data exists, and caching must also work in the dev environment
- Use as many built-in Next.js data-fetching and caching features as possible
- Navigation between list ↔ details/settings uses React `<ViewTransition>`: slide over from the right going in, slide back going back to the list

- Project type: **side project to share** (public URL, decent polish), no deadline

> A public Pokédex web app built with Next.js 16 (App Router), React 19, TypeScript and Tailwind. It shows every Pokémon (name, number, sprite and types) from PokeAPI's GraphQL endpoint in a list you can search instantly. Data is fetched once and cached, so the app never asks PokeAPI for something it already has, even after a dev-server restart. Clicking a Pokémon slides its details page in from the right, and going back slides the list back in. Settings opens the same way.

### Visual direction (confirmed references)

- **List view:** red header over a white list. [Reference](https://cdn.dribbble.com/userupload/28070127/file/original-f77f612c9c30beeeae82dbc3bcf15e07.png?format=webp&resize=400x300&vertical=center): Pokédex-red and white panels, round artwork, light and dark variants.
- **Details view:** whole-screen background in the Pokémon's main type colour, with a large faded type icon behind the artwork. Name and number at the top, type pills, then tabs (About / Stats / Evolution). [Reference](https://cdn.dribbble.com/userupload/31017963/file/original-d258d6bb4f66e782f32303397ddae704.png?resize=752x&vertical=center)
- **Type colouring:** one colour per type, shared across the app. Type pills show an icon plus the name. List rows show the type colours too, through the pills and/or a tint. [Reference](https://cdn.dribbble.com/userupload/41436890/file/still-b210bce964930c8870a9279c30b63675.gif?format=webp&resize=400x300&vertical=center)
- **App palette:** classic Pokédex device. Pokédex red, dark outlines, a light-blue lens accent, small yellow and teal highlights. [Reference](https://dribbble.com/shots/5497614-Pokedex)

Open: where the type icons come from (PokeAPI has type sprites, or a free icon set), and the exact colour for each type.

## 2. Features

### MVP

1. **Searchable list on `/`**
   - All ~1,300 Pokémon appear in number order on first load, with no loading spinner
   - Typing filters straight away by name or number ("char", "25"), and `?q=` updates in the URL
   - Refreshing, or coming back from details, keeps the search
2. **Type-coloured rows**
   - Each row shows sprite, `#001` number, name, and type pills with icon and colour
   - Each row has a tint or stripe in its main type's colour
   - All 18 types have a colour, shared across the app
3. **Details skeleton page** `/pokemon/[name]`
   - Background in the main type colour, faded type icon, artwork, name, number, type pills
   - Tabs (About / Stats / Evolution) are present but show "Coming soon"
   - A back button returns to the list
4. **Settings skeleton page** `/settings`
   - Opens from a button in the list header
   - Red header, back button, placeholder content
5. **Slide view transitions**
   - List → details/settings slides the new page in from the right
   - The back button and browser Back both slide the list back in from the left
   - No slide when "reduce motion" is on
6. **Loading and error states**
   - Each route has a `loading.tsx` skeleton in the app's style
   - A PokeAPI failure shows a styled error page with Retry, not a crash
7. **Never-refetch caching**
   - Restarting `next dev` and reloading makes zero PokeAPI requests (checked with a log line for each real fetch)
   - A production build fetches data once and serves static pages; visitors never trigger a PokeAPI call
8. **Not-found page**
   - `/pokemon/notapokemon` and unknown URLs show a styled 404 with a link back to the list
9. **PWA** (`app/manifest.ts` + Serwist)
   - Chrome and Safari offer "Install"; own icons and a red theme colour
   - With the network off, the list, search, sprites and already-visited details pages still work

### Later
- Long-list performance (virtualised list for ~1,300 rows on phones)

### Out of scope
- User accounts and logins
- Favourites synced across devices
- Filter by type
- Full details tab content (About / Stats / Evolution)
- Working settings (theme, sprite style, language)

_Out-of-scope items can be brought back later as new pages are added._

## 3. Tech stack and libraries

| Area | Choice | Built-in or library | Why |
|---|---|---|---|
| Framework | Next.js 16.x, App Router | Built-in | User requirement; latest stable is 16.5.0 |
| UI | React 19.x | Built-in | User requirement |
| Language | TypeScript | Built-in | User requirement |
| Styling | Tailwind CSS 4.x | Library | User requirement |
| Data source | PokeAPI **GraphQL** endpoint for the list (one query returns names, IDs and types) | External API | Types for every Pokémon in 1 request instead of ~1,300 REST calls |
| Server caching | Next.js `"use cache"` + `cacheLife('max')` (Cache Components) | Built-in | Most Next.js-native caching; cached results reused across requests |
| Persistent cache store | Small custom file-system handler registered via `cacheHandlers` in `next.config.ts` | Built-in hook, our code | Default store is in-memory only; disk store survives `next dev` restarts so we never re-fetch |
| PWA manifest | `app/manifest.ts` | Built-in | Next.js generates the web manifest natively |
| Service worker | Serwist (`@serwist/next`) | Library | Maintained successor to next-pwa; caching rules for offline list, sprites and visited pages without hand-writing a service worker |
| Details pages | First 151 prerendered at build via `generateStaticParams`; the rest made on first visit and stored with `"use cache: remote"` (Vercel's shared runtime cache) | Built-in | Quick builds, the most popular pages instant; on-demand pages fetch from PokeAPI once, then never again |
| Images | `next/image` with `unoptimized` for sprites and artwork (from PokeAPI's GitHub image host) | Built-in | Lazy loading and sizing without using Vercel Hobby's image-optimisation quota; the service worker caches them |
| Type icons | Open-source MIT-licensed SVG set, copied into the repo | Library (assets) | Recolourable, sharp, work offline, can be used as the big faded background icon; licence checked before adding |
| Testing | Vitest for unit tests (search, data mapping); Playwright smoke tests (list, details, 404, offline) | Libraries | Covers the acceptance points without a heavy test suite |
| GraphQL fetching | Built-in `fetch` (inside `"use cache"` functions) + **GraphQL Code Generator** (`client` preset) for typed queries | Built-in + library | Types come from PokeAPI's real schema rather than hand-written guesses. The schema is downloaded once by introspection into a committed `schema.graphql` (Claude's pick), so codegen, CI and builds never call PokeAPI |
| Package manager | npm | Built-in (Node) | User's pick; nothing extra to install |
| Lint + format | Biome | Library | One fast tool for both; offered by `create-next-app` |
| Search | Client-side filter over the cached list, query synced to `?q=` | Built-in (React + Next `useSearchParams`/router) | Instant results, no API calls; back/refresh keep the search |

_Other choices pending._

## 4. Data model

- `PokemonSummary` (list item): `id`, `name`, `types[]`; sprite URL derived from `id`.
- _Details-page model TBD._

## 5. Infrastructure

- **Hosting:** Vercel, Hobby (free) plan, under the user's personal Vercel team. The Vercel plugin is connected in Claude Code.
- **Repo:** public GitHub repo under the user's account, created with the `gh` CLI; Vercel linked to it so every push to `main` deploys.
- **Environments:** local (`next dev`), preview (a Vercel URL per PR), production (`main`).
- **Local setup:** native Node (v26 installed) with **npm**; no Docker needed.
- **CI:** GitHub Actions on every PR runs Biome lint, `tsc` type check, Vitest and Playwright. Free and unlimited for public repos.
- **Vercel for the rest:** builds, preview URLs, production deploys, Analytics + Speed Insights (free tier).
- **Secrets:** none. PokeAPI needs no key.
- **Domain:** default `*.vercel.app` URL for now (Claude's pick).
- **Cost:** $0/month (Vercel Hobby, free GitHub Actions on a public repo, free PokeAPI).

## 6. Build order

Each milestone ends in something working that can be checked. If a check in M0 fails, stop and agree a change before continuing.

**M0. Setup and checks**
- `create-next-app` (TypeScript, Tailwind, Biome, App Router, npm)
- git, public GitHub repo, Vercel project linked, GitHub Actions workflow (lint, types, tests)
- Check against current docs: Next.js `<ViewTransition>` forward/back API, `cacheHandlers` interface, Serwist Turbopack support, PokeAPI GraphQL endpoint
- Download the PokeAPI schema once into `schema.graphql`; set up GraphQL Codegen with an `npm run codegen` script

**M1. Data and caching**
- PokeAPI GraphQL list query mapped to `PokemonSummary`
- `"use cache"` + `cacheLife('max')` with the disk cache handler
- Log every real fetch; prove a dev restart makes zero PokeAPI calls
- Vitest tests for the mapping

**M2. List page**
- Root layout, red header, type colour + icon set
- Rows with sprite, number, type pills and tint
- Search synced to `?q=`; loading and error states

**M3. Details, settings, 404**
- `/pokemon/[name]` skeleton: type background, faded icon, artwork, pills, placeholder tabs
- Prerender #1–151 via `generateStaticParams`; others on demand with `"use cache: remote"`
- `/settings` skeleton; styled not-found page

**M4. View transitions**
- Slide in from the right / back from the left; respects reduce motion

**M5. PWA**
- `app/manifest.ts` and icons; Serwist service worker
- Offline list, sprites, visited details pages

**M6. Tests and launch**
- Playwright smoke tests for the acceptance points
- First production deploy; check every acceptance point on the live URL

## 7. Open questions and risks

Open questions:
- Which SVG type-icon set to use (checked for licence at build time). Accepted as open until M2.

Risks (added):
- PokeAPI GraphQL is labelled **beta**; may change or have its own limits. Fallback: REST list endpoint (names/IDs only)
- Custom `cacheHandlers` interface is newer API surface; verify against Next 16.5 docs before building
- Serwist's Next.js plugin has historically needed webpack, while Next 16 uses Turbopack by default; check its current Turbopack support before building (fallback: hand-written `public/sw.js`)
- If PokeAPI's GraphQL endpoint has introspection turned off, the schema must come from PokeAPI's published repo instead; check in M0
- Production hosts (Vercel/Netlify) wipe the disk between runs, so the dev disk cache won't persist there; production relies on build-time fetching

Risks:
- `<ViewTransition>` is stable in React 19.3, but Next.js still gates its integration behind `experimental.viewTransition`
- Directional (forward/back) slide needs transition types; exact Next.js API to verify at build time

## 8. Decision log

1. Use Next.js App Router with React, TypeScript and Tailwind (from brief).
2. Root page `/` is a searchable Pokémon list; skeleton Settings and Pokémon-details pages (from brief).
3. Slide-from-right / slide-back page transitions with React `<ViewTransition>` (from brief).
4. Project type: side project to share.
5. Server caching via `"use cache"` + `cacheLife('max')`, backed by a custom disk `cacheHandlers` store so it persists across dev restarts.
6. List rows show name, number, sprite and types, fetched in one PokeAPI GraphQL query.
7. Search is client-side over the cached list, synced to the `?q=` URL param.
8. Visual direction: red-header/white list, type-coloured details page with a faded type icon, type colours shown on the list, classic Pokédex palette (references in Summary).
9. Phase 1 summary confirmed; no deadline.
10. MVP features confirmed: searchable list, type-coloured rows, details skeleton, settings skeleton, slide transitions, loading/error states, never-refetch caching, not-found page.
11. PWA is in the MVP: installable, offline list + visited pages, built with `app/manifest.ts` + Serwist.
12. Later: long-list performance only.
13. Out of scope: accounts, synced favourites, type filter, full details tabs, working settings.
14. Acceptance points for all 9 MVP features confirmed.
15. Host on Vercel (Hobby plan).
16. Details pages: prerender #1–151 at build, the rest on first visit, stored with `"use cache: remote"`.
17. Images: `next/image` with `unoptimized`.
18. Type icons: open-source SVG set in the repo.
19. Testing: Vitest unit tests + Playwright smoke tests.
20. npm as package manager; Biome for lint and format.
21. Public GitHub repo; GitHub Actions runs lint, types and tests on each PR; Vercel handles builds, previews, production, Analytics and Speed Insights.
22. Default `*.vercel.app` domain for now (Claude's pick).
23. Build order M0–M6 confirmed.
24. GraphQL: built-in `fetch` + GraphQL Code Generator, from a committed `schema.graphql` snapshot.
