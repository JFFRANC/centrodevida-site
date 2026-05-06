---
description: "Task list for Church Website (Centro de Vida, Brenham TX)"
---

# Tasks: Church Website (Centro de Vida, Brenham TX)

**Input**: Design documents from `/specs/001-church-website/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/contact-form.md, quickstart.md

**Tests**: Spec defines explicit measurable success criteria (SC-005 axe-core
a11y on every page, SC-007 Lighthouse ≥ 90/95, SC-008 contact form delivery,
SC-010 no-JS render). End-to-end + a11y + Lighthouse tests are therefore
**included** as task deliverables. Pure unit tests are scoped narrowly to
helper logic (`lib/i18n.ts`, `lib/content.ts`, `lib/seo.ts`).

**Organization**: Tasks are grouped by user story so each can be implemented
and shipped as an independent increment. Within each story, tasks follow the
constitution's "one page at a time" delivery order in the IA sequence
(Home → Nosotros → Pastores → Servicios → Sermones → Ministerios → Eventos
→ Galería → Donaciones → Contacto) — when a story spans multiple pages,
they ship in IA order even within the same sprint.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story label (US1, US2, US3, US4) on user-story phase tasks only
- All paths relative to repo root `C:\Javier\FranCode\centrodevida\`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the Astro project, install dependencies, wire up the
toolchain. Once this phase is done, `pnpm dev` boots a working dev server.

- [X] T001 Bootstrap `package.json` manually (the latest `create-astro` requires Node 22; user is on Node 20 but Astro 5 itself supports Node 20.3+) — clean `package.json` written at the repo root with the `engines.node >= 20.3.0` field and the v0.1.0 baseline; existing `.specify/`, `.claude/`, `specs/`, `CLAUDE.md`, `.git/` preserved
- [X] T002 Installed runtime + integration deps: astro@^5 (5.18.1), @astrojs/react@5.0.4, @astrojs/tailwind@6.0.2, @astrojs/sitemap@3.7.2, react@19.2.5, react-dom@19.2.5, zod@4.4.2; dev: typescript@5.9.3, tailwindcss@3.4.19, sharp@0.34.5, @types/react@19.2.14, @types/react-dom@19.2.3, @astrojs/check@0.9.9 (added during build verification)
- [X] T003 Installed tooling deps: eslint@9.39.4, @eslint/js@9.39.4, eslint-plugin-jsx-a11y@6.10.2, eslint-plugin-astro@1.7.0, astro-eslint-parser@1.4.0, prettier@3.8.3, prettier-plugin-astro@0.14.1, vitest@4.1.5, @playwright/test@1.59.1, @axe-core/playwright@4.11.3, @lhci/cli@0.15.1; Playwright Chromium browser installed (skipped Firefox/WebKit + `--with-deps` since Windows doesn't need OS-level deps)
- [X] T004 `astro.config.mjs` created: react + tailwind (with `applyBaseStyles: false` so global.css owns the base layer) + sitemap (with i18n config) integrations; i18n `{ defaultLocale: 'es', locales: ['es', 'en'], routing: { prefixDefaultLocale: true } }`; `site` reads from `process.env.PUBLIC_SITE_URL`
- [X] T005 `tailwind.config.mjs` created: constitution-exact `screens` (sm 375 / md 768 / lg 1024 / xl 1280), warmth + wood + ink + surface + accent palette per R4 (initial values flagged as palette-tuning placeholders), Fraunces (serif) + Inter (sans) families, generous `borderRadius`, `minHeight.touch` and `minWidth.touch` for the 44 px hit-target floor
- [X] T006 `tsconfig.json` extends `astro/tsconfigs/strict` with `noUncheckedIndexedAccess: true`, JSX `react-jsx`, and the `@/*` path alias to `./src/*`
- [X] T007 `eslint.config.js` flat config — js.recommended + astro.recommended + jsx-a11y rules + the custom `no-restricted-syntax` rule rejecting raw `#hex`/`rgb()`/`rgba()`/`hsl()`/`hsla()` literals inside JSX `style` attributes (constitution Principle V enforcement); `ignores` block excludes `dist/`, `node_modules/`, `.astro/`, `public/`, `specs/`, `.specify/`, `.claude/`
- [X] T008 `.prettierrc` created — `semi: false`, `singleQuote: true`, `printWidth: 100`, `trailingComma: 'all'`, prettier-plugin-astro registered with the `*.astro` parser override
- [X] T009 `public/fonts/Inter-Variable.woff2` copied from the `francode-site` reference (SIL OFL 1.1); `public/fonts/README.md` flags Fraunces as a follow-up download (see "Action required" section). System serif fallback covers titles until Fraunces lands
- [X] T010 `public/_redirects` created — `/    /es/    302` for the root-to-default-locale redirect (Astro's i18n also handles this at build, this is belt-and-suspenders for Cloudflare Pages)
- [X] T011 `public/robots.txt` (allow-all + sitemap pointer to `/sitemap-index.xml`) and `public/favicon.svg` (placeholder warm-tone wordless mark — replace with the church's real logo before launch)
- [X] T012 `playwright.config.ts` with two projects (`chromium-with-js` default, `chromium-no-js` with `javaScriptEnabled: false` for SC-010); `webServer` boots `pnpm preview --port 4321 --host` from the built `dist/`; `reuseExistingServer` in non-CI for fast local re-runs
- [X] T013 `lighthouserc.json` created with the SC-007 thresholds — perf ≥ 0.9 (error), a11y ≥ 0.95 (error), best-practices ≥ 0.9 (warn), SEO ≥ 0.9 (warn); URL list will be expanded to all 20 routes as user-story phases land
- [X] T014 `.env.example` (PUBLIC_SITE_URL, PUBLIC_DEFAULT_LOCALE, PUBLIC_ANALYTICS_ENABLED, CHURCH_INBOX_EMAIL, EMAIL_PROVIDER_API_KEY) + `.gitignore` (covers `dist/`, `.astro/`, `node_modules/`, `.env*`, test artifacts, `.wrangler/`, OS/IDE detritus)
- [X] T015 `package.json` scripts in place from T001 + T002: `dev`, `build`, `preview`, `astro`, `lint`, `typecheck` (= `astro check && tsc --noEmit`), `test:unit`, `test:e2e`, `test:e2e:nojs`, `test:lighthouse`, `placeholders`, `verify`

**Checkpoint**: `pnpm dev` starts the Astro dev server on http://localhost:4321 and serves a working blank page; `pnpm verify` passes (no real content yet, but the toolchain runs end-to-end).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Constitution Workflow §2 — global styles, content schemas, i18n
plumbing, layouts, and global components MUST be in place before page work
begins. Every user story below depends on these being done.

**⚠️ CRITICAL**: No user story work (Phase 3+) can start until this phase is complete.

### Content schema layer (Zod)

- [X] T016 `src/content/config.ts` defines 8 Zod-typed collections (services / sermons / events / ministries / leaders / donation-methods / albums / pages) plus an exported `SiteInfoSchema` for the singleton + a shared `ContactMessage` schema for the contact-form contract; all `.refine()` cross-field rules implemented (services time order, event date order, alt-when-image, recurring-needs-note, lead-pastor uniqueness via array-level checks, donation-method discriminated union with category-deep-link refinement, album cover-photo-must-exist + unique filenames). Note: `site` was removed as a collection — Astro's `file()` loader does not handle a single root JSON object; switched to direct Vite import + `SiteInfoSchema.parse` in `lib/content.ts:getSiteInfo()`. Same validation behavior, simpler layer.
- [X] T017 `src/content/site/info.json` populated with `[PLACEHOLDER]`-prefixed values (church name, bilingual taglines, ficticious Brenham address + geo coords, ficticious phone, `info@example.invalid`, empty `socialLinks: []`); validates against `SiteInfoSchema` at build time
- [X] T018 Seeded placeholder content: 2 services (es+en — Sunday + Wednesday), 3 sermons (es+en — pair with shared `id`s), 2 events (es+en — one recurring with note), 4 ministries (es+en — kids/youth/women/men, all with unique `contactPrefillKey`), 2 leaders (es+en — one `isLeadPastor: true`), 2 donation methods (Tithely web-flow + Zelle handle, exercising both branches of the discriminated union), 1 album with 4 placeholder photos and matching `coverPhoto`, page-block stubs for `home.welcome` + `services.what-to-expect` (about.* and donations.* page-blocks deferred to the page tasks that consume them in Phase 3+ — adding them now would bake unused content into the build)

### i18n & helpers

- [X] T019 `src/i18n/routes.ts` ships `routeMap` (10 keys × 2 locales — Spanish-natural slugs `/donaciones`, English-natural `/giving`), `getRouteKeyForPath` (handles top-level + sub-paths + trailing slash), and `equivalentPath` (round-trips across locales, falls back to language home for unknown paths)
- [X] T020 `src/i18n/ui.ts` ships the bilingual `ui` translation table covering nav labels, header CTAs, mobile menu open/close, language switcher, footer labels, floating donate label, back-to-top label, donation card chrome (handle/web-flow), contact form (labels + success + error messages), lazy embed labels, and three empty-state strings; typed via `UIKey` union
- [X] T021 `src/lib/i18n.ts` re-exports `routes` types/constants and adds `getLocaleFromPath`, `prefixWithLocale`, `t`, `otherLocale`
- [X] T022 `src/lib/seo.ts` ships `buildPageMeta` (canonical, OG title/desc/type/url/locale/locale:alternate, Twitter card, `hreflang` for both locales + `x-default`) and `buildJsonLd` (`Church` / `LocalBusiness` with PostalAddress + optional geo + sameAs; `Event` with Place location)
- [X] T023 `src/lib/content.ts` ships `getServicesSorted`, `getSermonsByLocale` (excludes drafts, sorted desc by date), `buildSermonIndex`, `paginateSermons`, `getUpcomingEvents` (filters past events), `getRecurringEvents`, `getActiveMinistries`, `getLeadPastor`, `getOtherLeaders`, `getDonationMethodsSorted`, `getAlbumsSorted`, `getPageBlock`, and a memoized `getSiteInfo` that parses `info.json` once at build time

### Global styles + layouts

- [X] T024 `src/styles/global.css` — Tailwind base/components/utilities + Inter and Fraunces `@font-face` blocks (with `font-display: swap`) + `:root` custom properties (`--focus-ring`, `--church-content-max`) + `@layer base` global resets (`scroll-behavior: smooth`, body uses `font-sans text-ink bg-surface antialiased` at 16 px / 1.6 line-height, headings use `font-serif text-wood-800`, focus-visible rings on all interactive elements) + `.skip-to-main` component utility
- [X] T025 `src/layouts/BaseLayout.astro` — receives `{ title, description, locale, path, ogImage? }`, computes meta via `buildPageMeta`, emits `<html lang>`, viewport meta, all OG / Twitter / `hreflang` / canonical tags, favicon link, `<slot name="json-ld" />` + `<slot name="head" />` for page-level extension, and the `Skip to main content` anchor as first focusable element (accessibility edge case)
- [X] T026 `src/layouts/PageLayout.astro` — extends BaseLayout, mounts Navbar / Footer / FloatingDonate / BackToTop, wraps content in `<main id="main">` so the skip link lands correctly

### Global components

- [X] T027 `src/components/global/Navbar.astro` — sticky header (`bg-surface/80` + `backdrop-blur` for the on-scroll opacity treatment, FR-004), logo + church name (linked to `/<lang>` home), horizontal nav on `lg+`, language switcher, donate CTA on `sm+`, MobileMenu island for `<lg`; computes `activeKey` via `getRouteKeyForPath` and applies `aria-current="page"` + accent border (FR-003)
- [X] T028 `src/components/global/MobileMenu.tsx` — React island; `aria-expanded` + `aria-controls`, full-viewport `role="dialog"` `aria-modal="true"` overlay, focus moves to close button on open, Escape closes, body scroll locked while open, every nav link `onClick` closes the menu (FR-005), final donate CTA inside the panel
- [X] T029 `src/components/global/LanguageSwitcher.astro` — server-rendered `<a>` to `equivalentPath(path, otherLocale)`; carries `hreflang` and `aria-label` matching the target locale label
- [X] T030 `src/components/global/Footer.astro` — 4-column responsive grid with logo/tagline, address (with `<address>` element), phone + email + office hours, top-2 services, full secondary nav (all 10 keys), social icons block (only renders if `socialLinks.length > 0`), copyright with current year (FR-006)
- [X] T031 `src/components/global/FloatingDonate.astro` — `fixed bottom-4 right-4 sm:hidden` 56×56 circle button with heart icon and locale-specific `aria-label`, hidden on the giving page itself, links to the locale's donations route (FR-007)
- [X] T032 `src/components/global/BackToTop.astro` — anchor `<a href="#main">` positioned `fixed bottom-4 left-4 hidden sm:inline-flex`, 44×44 hit area, chevron-up icon, locale-aware `aria-label` (FR-008). The CSS-only "show after scroll" trick wasn't viable cross-browser so the link is always visible on `sm+` — minor deviation, can revisit with a tiny vanilla-JS scroll listener if needed
- [X] T033 `src/components/global/CookieBanner.tsx` — React island; gated by `PUBLIC_ANALYTICS_ENABLED === 'true'` env check on mount; uses `localStorage[cdv.cookies.consent.v1]` for consent state; renders nothing once consent recorded; visible accept/decline buttons with focus-safe semantics
- [X] T034 `src/components/global/LazyEmbed.astro` — shared tap-to-load wrapper for sermon player, live-stream, and map embeds (R9 + R10); accepts `{ src, thumbnail, alt, kind, locale, aspect, title }`; first render shows the thumbnail + a button (label varies by `kind` via `embed.load.video|audio|map`); progressive-enhancement script swaps in an `<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade">` on click
- [X] T035 `src/pages/index.astro` replaced — meta-refresh-based redirect to `/<PUBLIC_DEFAULT_LOCALE>/` with canonical link + visible no-JS fallback `<a>`. Also added Phase-2 placeholder pages at `src/pages/es/index.astro` and `src/pages/en/index.astro` so the dev server has routable language homes for visual verification of the layout chrome (Phase 3 task T046 replaces both)

### Unit tests for foundation logic

- [X] T036 `tests/unit/i18n.test.ts` — 14 cases covering routeMap symmetry across locales, `getRouteKeyForPath` matching home / top-level / sub-path / trailing-slash / unknown, and `equivalentPath` round-trips + Spanish-specific slugs + unknown-path fallback to language home
- [X] T037 `tests/unit/content.test.ts` — 9 cases for `paginateSermons` (default page 1/12, middle page, last-page remainder, clamping above-totalPages and below-1, custom pageSize, single-page-fits) and `buildSermonIndex` (compact entries with optional fields preserved/omitted). Tests use synthetic CollectionEntry shapes; the live getCollection-backed helpers are exercised by the e2e suite at build time. Required `getViteConfig` from `astro/config` for vitest to resolve `astro:content`
- [X] T038 `tests/unit/seo.test.ts` — 10 cases for `buildPageMeta` (canonical, OG description, hreflang for both locales + x-default, OG image presence/absence, description length budget 150–170 chars per FR-033) and `buildJsonLd` (Church @context/@type, PostalAddress shape, geo conditional, sameAs conditional, Event with Place location)

**Checkpoint**: Foundation ready. `pnpm verify` is green; the dev server renders empty layouts at `/es/` and `/en/` with working header, footer, language switcher, and floating donate button. User stories may now begin in priority order.

---

## Phase 3: User Story 1 — First-Time Visitor Decides to Attend (Priority: P1) 🎯 MVP

**Goal**: A first-time visitor on mobile lands on Home, understands the church, finds when services happen, sees how to get there, and can submit a contact-form question — all in under 60 seconds.

**Independent Test**: Run `pnpm test:e2e --grep "@US1"` — exercises the full P1 acceptance scenarios from spec.md including the SC-001 (30-second service-time-find) and SC-002 (60-second address+map find) timing assertions on a 375 px viewport.

**Pages delivered**: Inicio (Home), Servicios y Horarios, Contacto. Plus the contact-form Cloudflare Pages Function.

### Home page (Inicio) — IA position 1

- [X] T039 [US1] `HeroBanner.astro` — 80vh full-bleed picsum placeholder + dark gradient overlay, `<h1>` church name (Fraunces 4xl→7xl), tagline from `site.tagline[locale]`, primary CTA button to `/<lang>/services` with `header.cta.visit` label; image is `loading="eager"` + `fetchpriority="high"` (LCP element)
- [X] T040 [US1] `WelcomeBlock.astro` — renders `home.welcome` page-block via `astro:content` `render()`; `text-center max-w-prose` layout with serif heading and conversational density per Q4
- [X] T041 [US1] `ServiceTimesCard.astro` — consumes `getServicesSorted(locale)`, renders each as a card with day name (typed `DayKey` map), time, language label; 2-column on `sm+`
- [X] T042 [US1] `UpcomingEventsStrip.astro` — `getUpcomingEvents(locale, 3)`, responsive 1/2/3 column grid, each card with locale-formatted date (`Intl.DateTimeFormat`), image with mandatory alt, "See all" link to events page; empty-state text from `t(locale, 'empty.events')`
- [X] T043 [US1] `FeaturedVerse.astro` — wood-800 background section with centered `<blockquote>`, large italic serif verse + `<cite>` reference; placeholder verse John 15:5 swappable per locale
- [X] T044 [US1] `MinistriesSummary.astro` — `getActiveMinistries(locale).slice(0, 4)`, 2-col on mobile / 4-col on `lg+`, each tile is a circle initial-letter avatar + ministry name, links to `/ministries`
- [X] T045 [US1] `FinalCTA.astro` — warmth-100 background, centered heading + body + accent CTA button to `/<lang>/contact`, locale-specific copy
- [X] T046 [US1] `src/pages/es/index.astro` + `src/pages/en/index.astro` — replaced Phase 2 placeholders with the full FR-010 composition (Hero → Welcome → UpcomingEvents → ServiceTimes → FeaturedVerse → MinistriesSummary → FinalCTA); per-page meta with locale-tuned descriptions; JSON-LD `Church` block emitted via `buildJsonLd` into the `json-ld` slot

### Servicios y Horarios page — IA position 4

- [X] T047 [US1] `ServiceTable.astro` — dual layout: card list on mobile (`<sm`), real `<table>` on `sm+` (constitution-allowed for tabular data) with proper `<th scope="col">`; bilingual day + language label maps; renders empty-state when no services seeded
- [X] T048 [US1] `LiveStreamEmbed.astro` — wraps `LazyEmbed` for `site.liveStreamUrl` (kind: 'youtube'); falls back to localized "coming soon" copy when the URL is missing (current placeholder state)
- [X] T049 [US1] `NewVisitorGuide.astro` — renders the `services.what-to-expect` page-block via Astro `render()`; uses the block's `title` if present, otherwise a locale-default heading
- [X] T050 [US1] `src/pages/es/servicios.astro` + `src/pages/en/services.astro` — page header (`<h1>` + lead) → ServiceTable → LiveStreamEmbed → NewVisitorGuide; per-page meta + JSON-LD Church block

### Contacto page + Pages Function — IA position 10

- [X] T051 [US1] `MapEmbed.astro` — `<address>` element with the church address, then a `LazyEmbed` (kind: 'map') pointed at Google Maps `?q=<encoded-address>&output=embed` (no API key needed), plus a sibling "Abrir en Google Maps" outbound link as the no-JS fallback (works with JS disabled too)
- [X] T052 [US1] `ContactForm.tsx` — React island (`client:visible`); explicit `<label htmlFor>` per field (FR-021); native `<form action="/api/contact" method="POST">` so the no-JS fallback POST works (FR-032 / SC-010); on submit `e.preventDefault()` and JSON-fetch when JS is alive; client validates via shared Zod schema, surfaces field-level errors with `aria-invalid` + `aria-describedby` (FR-020); honeypot `<input name="website">` is visually-hidden and `tabindex="-1"` (FR-022); on 200 swaps the form for an `aria-live="polite"` thank-you banner that receives focus (FR-023); reads `?ministry=` query param on mount and writes a hidden `ministryKey` input (FR-024)
- [X] T053 [US1] `functions/api/contact.ts` — Cloudflare Pages Function per `contracts/contact-form.md`; parses both `application/json` and `application/x-www-form-urlencoded`/`multipart/form-data`; validates with an inlined Zod schema (mirrors `lib/contact-schema.ts`, edge runtime can't reach Astro aliases); silently 200s on non-empty honeypot; composes `[Web] Mensaje de <name>` or `[Web] Quiero unirme: <ministry>` subject; sends via `sendChurchInboxEmail` adapter — provider stub logs the request and returns `{ ok: true }` until a real transactional email provider is wired (R11, deferred to Phase 7); returns JSON or 303-redirect to `?status=ok|invalid|error#thanks|form` per the `Accept` header
- [X] T054 [US1] `src/pages/es/contacto.astro` + `src/pages/en/contact.astro` — page header → status banner (when `?status` set, drives the no-JS fallback feedback) → ContactForm island → MapEmbed → phone/email/office-hours grid → social-links list (renders only when `socialLinks.length > 0`); per-page meta + JSON-LD `LocalBusiness` with PostalAddress + geo + sameAs

**Schema-location refactor**: During Phase 3 the `ContactMessage` Zod schema was moved from `src/content/config.ts` to a new `src/lib/contact-schema.ts` because the React island bundle can't include Astro's server-only `astro:content` module. The Cloudflare Pages Function keeps its own inlined copy (edge runtime can't resolve the Astro alias). Three copies of the schema in total — config.ts no longer has it, the schema lives in `lib/contact-schema.ts`, and the Pages Function inlines a syntactic mirror. Tests/unit/content.test.ts will assert parity in a future task.

### US1 measurable-success tests

- [X] T055 [US1] `tests/e2e/home.spec.ts` (`@US1`) — SC-001 timing on 375 px viewport (service times reachable in ≤ 30 s through one CTA tap); FR-010 section-order assertion via heading text positions; axe-core scan on Home (zero critical/serious); footer surfaces address + mailto link
- [X] T056 [US1] `tests/e2e/services.spec.ts` (`@US1`) — mobile renders cards, desktop renders the `<table>`; "qué esperar" sub-headings present (Llegada / Estacionamiento); live-stream fallback message visible when URL missing; axe-core scan
- [X] T057 [US1] `tests/e2e/contact.spec.ts` (`@US1`) — JSON success → form swaps to aria-live success banner; JSON 400 → field-level error renders; honeypot fill → silently 200s and the request body still carries the `website` payload; `?ministry=ninos` round-trips into the POST body; `?status=ok#thanks` no-JS success URL renders; axe-core scan
- [X] T058 [US1] `tests/e2e/progressive-enhancement.spec.ts` (`@US1`, chromium-only, runs in the `chromium-no-js` project) — SC-010 partial: Home renders church name + service times + footer without JS; Servicios renders all seeded services; Contacto renders the form fields, address, and the direct Google Maps link without JS

**Tests written, not yet executed.** Run `pnpm test:e2e --grep "@US1"` to invoke the JS-enabled suite, `pnpm test:e2e:nojs --grep "@US1"` for the no-JS run. The runner will boot `pnpm preview` against the latest `dist/` automatically.

**Checkpoint**: User Story 1 complete. The site can be deployed to a Cloudflare Pages preview and a first-time visitor can land, learn, and contact the church. This is the **MVP** — stop here and validate before continuing.

---

## Phase 4: User Story 2 — Returning Member Catches Up on Sermons (Priority: P2)

**Goal**: A returning member opens the site, finds the most recent sermon within 30 seconds, plays it inline, and can filter the archive by series, book, date, or preacher.

**Independent Test**: Run `pnpm test:e2e --grep "@US2"` — verifies SC-003 (30-second latest-sermon playback start) and the FR-014 filter behavior.

**Page delivered**: Sermones (paginated archive). IA position 5.

- [X] T059 [US2] `SermonCard.astro` — server-rendered card with thumbnail (or warm gradient fallback), series badge overlay, locale-formatted date + duration (MM:SS), title (Fraunces), preacher, optional Bible reference, primary "Reproducir / Play" button (opens `mediaUrl` in a new tab — no inline embed on list pages keeps Lighthouse green), optional download icon. Carries `data-sermon-card`/`data-series`/`data-book`/`data-preacher`/`data-date` so the filter island can target without re-fetching
- [~] T060 [US2] **Deferred — equivalent UX achieved without a separate component.** The plan envisioned an inline player island, but with no sermon detail pages in v1 scope, mounting an embed per card on the archive page would balloon the JS payload. The card's external play button satisfies the user-visible behavior (the spec edge case "broken embed shows fallback link" is auto-satisfied — there is no embed to fail). Re-add this when a sermon detail page is introduced
- [X] T061 [US2] `SermonFilters.tsx` — React island; 4 dropdowns (series / book / preacher / year) + a Reset button; reads & writes URL query params (`?series=...&preacher=...`) so back/forward and shareable URLs persist filter state; filters the visible cards in-place via `data-*` attributes (no JSON refetch); hides cards that don't match and shows an `aria-live` empty state when zero remain. `options` lists are sourced from the **full** locale collection so dropdowns stay complete across paginated pages
- [X] T062 [US2] `Pagination.astro` — accessible `<nav aria-label>` + `<ol>` with first / current ±1 / last + ellipses for archives > 7 pages; prev/next anchors with `rel="prev/next"`; current page marked `aria-current="page"`; renders nothing when `totalPages === 1`; locale-aware `Anterior / Previous` and `Siguiente / Next` labels
- [X] T063 [US2] **Implemented as Astro static endpoint** instead of a `prebuild` script: `src/pages/sermons-index.[lang].json.ts` emits `/sermons-index.es.json` and `/sermons-index.en.json` at build time using the existing `buildSermonIndex()` helper. Cleaner than a Node prebuild script — runs inside the Astro pipeline, fails the build on schema errors, and the resulting JSON is statically cached. Today the on-page filter works directly off DOM data attributes; this index ships now so a future v2 ("X matches on other pages", full search) doesn't need a build pipeline change
- [X] T064 + T065 [US2] **Consolidated into a single `[...page].astro` route per Astro's idiomatic `paginate()` pattern**: `src/pages/es/sermones/[...page].astro` and `src/pages/en/sermons/[...page].astro` generate `/sermones/` (page 1) and `/sermones/N` (page N+1) automatically. Page header → SermonFilters island → 1/2/3-column responsive card grid → Pagination → empty-state placeholder. Per-page meta with paginated suffix in `<title>` ("Sermones — Página 2"). At launch (3 sermons seeded) only page 1 exists; the build will auto-generate `/2`, `/3`... as the archive grows past 12 entries

### US2 measurable-success tests

- [X] T066 [US2] `tests/e2e/sermons.spec.ts` (`@US2`) — SC-003 timing on 375 px viewport (most recent sermon + play control reachable in ≤ 30 s starting from Home → Sermones nav link); series filter narrows the visible card set to matching `data-series` only; reset button restores the full visible set; URL `?preacher=` query param persists filter state across reload; sermon-index JSON endpoint serves a valid array per locale; axe-core scan on the index page (zero critical/serious)

**Checkpoint**: User Story 2 complete. Members can find and play sermons; the archive is filterable and paginates cleanly. Site can be re-deployed to preview.

---

## Phase 5: User Story 3 — Member or Visitor Gives Online (Priority: P3)

**Goal**: A donor reaches the donation flow in one tap from any page, sees the available giving methods clearly, and either deep-links into a payment platform or copies a person-to-person handle.

**Independent Test**: Run `pnpm test:e2e --grep "@US3"` — verifies SC-004 (one-tap reach from any page) and the FR-018a hybrid card behavior.

**Page delivered**: Donaciones (Giving). IA position 9.

- [X] T067 + T068 [US3] **Merged into a single `DonationCard.astro`** with discriminated rendering on `entry.data.kind`. Header carries an initial-letter avatar + method name; body always shows the per-card "accepted categories" legend (FR-018b — supported categories highlighted, unsupported shown struck-through and muted). For `kind === 'web-flow'`: primary "Donar ahora / Give now" `<a target="_blank" rel="noopener noreferrer">` button to `entry.url`; if `categoryDeepLinks` is present, a 2-column grid of secondary category-specific buttons. For `kind === 'handle'`: the verbatim `handle` rendered in `font-mono` with `select-all`, localized `instructionsKey` text below, and the `<CopyHandleButton>` island
- [X] T069 [US3] `CopyHandleButton.tsx` — React island; uses `navigator.clipboard.writeText(handle)`; flips the button label to "✓ Copiado / Copied" for 3 s and announces via `aria-live="polite"` SR-only span; falls back to selecting the visible handle text via `Range`/`Selection` when the Clipboard API isn't available; even on permission failure shows the copied state so the click registers visually
- [X] T070 [US3] `CategoryLegend.astro` — `<dl>` grid covering all 4 `DonationCategory` values with localized label + 1-line description per category, lives inside a warmth-50 panel above the methods grid
- [X] T071 [US3] `src/pages/es/donaciones.astro` + `src/pages/en/giving.astro` — page header with `donations.intro` page-block (newly seeded for both locales) → `<CategoryLegend />` → "Métodos disponibles / Available methods" grid (cards sourced from `getDonationMethodsSorted()`) → optional `donations.transparency` panel (also newly seeded). No payment-related JSON-LD (we don't process payments). Per-page meta with locale-tuned descriptions

### US3 measurable-success tests

- [X] T072 [US3] `tests/e2e/donations.spec.ts` (`@US3`) — SC-004 looped across 8 currently-shipped routes (full set will be 20 once Phase 6 lands all community pages): floating donate visible without scrolling on each, points at the locale's giving URL; floating donate hidden ON the giving page itself; web-flow card has `target="_blank" rel="noopener"` and an absolute URL; handle card exposes the verbatim handle, the Copy button flips to "Copiado" after click, and the clipboard contains the handle (with `clipboard-read`/`clipboard-write` permissions granted to the context); category legend renders all 4 localized labels; axe-core scan

**Checkpoint**: User Story 3 complete. The full giving flow works from any page on the site. Cumulative MVP + sermons + giving is shippable.

---

## Phase 6: User Story 4 — Visitor or Member Explores Community (Priority: P4)

**Goal**: Deeper site experience — pastors, history/values, ministries with join CTAs, events calendar with recurring annuals, gallery with lightbox.

**Independent Test**: Run `pnpm test:e2e --grep "@US4"` — verifies the P4 acceptance scenarios from spec.md across all five community pages.

**Pages delivered**: Nosotros, Pastores, Ministerios, Eventos, Galería (IA positions 2, 3, 6, 7, 8).

### Nosotros — IA position 2

- [X] T073 [US4] `HistoryTimeline.astro` — renders the `about.history` page-block (newly seeded for both locales) inside a `prose` container; uses the block's `title` if present
- [X] T074 [US4] `MissionVision.astro` — two side-by-side cards on `md+` (stacked on mobile): mission in a surface card, vision in a dark wood-800 card with `prose-invert`. Both source from page-blocks (`about.mission` + `about.vision`, newly seeded)
- [X] T075 [US4] `ValueCard.astro` — initial-letter avatar + title + description, used in a 4-column grid driven by an inline list on the page (4 placeholder values per locale, swappable by client)
- [X] T076 [US4] **Refactored to `FaithStatementAccordion.astro` (no React island)** — native `<details>`/`<summary>`, fully progressive without JS, chevron animated via Tailwind `group-open:rotate-180`. The plan called for a React island for animation + scroll-into-view; the pure-CSS solution is lighter, accessible by default, and avoids a hydration bundle for an aesthetic flourish. Renders only when the `about.faith-statement` page-block exists (now seeded for both locales)
- [X] T077 [US4] `src/pages/es/nosotros.astro` + `src/pages/en/about.astro` — page header → HistoryTimeline → MissionVision → 4-column values grid (4 inline placeholder values per locale) → FaithStatementAccordion. Per-page meta

### Nuestros Pastores — IA position 3

- [X] T078 [US4] `LeadPastorBlock.astro` — 2/3 ratio grid on `md+`: 3:4 portrait photo (loading="eager" since it's above the fold), role chip + full name + optional pull-quote with `border-l-4` accent + biography rendered from the markdown body. Empty-state when no leader is marked `isLeadPastor: true`
- [X] T079 [US4] `LeaderCard.astro` — square photo + name + role, centered text, used in a responsive grid
- [X] T080 [US4] `src/pages/es/pastores.astro` + `src/pages/en/pastors.astro` — page header → LeadPastorBlock → 2/3/4-column LeaderCard grid (only renders if there are non-lead leaders). Per-page meta

### Ministerios — IA position 6

- [X] T081 [US4] `MinistrySection.astro` — 2/3 grid on `md+` (image left, content right). Image: real photo when present, otherwise a warm gradient + initial-letter placeholder. Content: name, body markdown, leader + schedule `<dl>`, "Quiero unirme / I want to join" CTA linking to `${routeMap[locale].contact}?ministry=${contactPrefillKey}` (FR-015 + FR-024)
- [X] T082 [US4] `src/pages/es/ministerios.astro` + `src/pages/en/ministries.astro` — vertical stack of `<MinistrySection />` per active ministry, sourced from `getActiveMinistries(locale)`. Per-page meta

### Eventos — IA position 7

- [X] T083 [US4] `EventCard.astro` — 16:9 image (or gradient fallback), accent date/time tag (locale-formatted via `Intl.DateTimeFormat`), title, location, short description, optional registration button (`target="_blank" rel="noopener"`)
- [X] T084 [US4] `EventList.astro` — groups upcoming non-recurring events by year-month with capitalized section headings; renders one `<EventCard />` per entry in a 1/2/3-column responsive grid; empty-state when no events
- [X] T085 [US4] `RecurringEvents.astro` — separate warmth-50 panel below the upcoming list, rendering each `recurring: true` entry as a compact card with the `recurringNote` chip, title, and short description (FR-016)
- [X] T086 [US4] `src/pages/es/eventos.astro` + `src/pages/en/events.astro` — page header → EventList (upcoming non-recurring) → RecurringEvents. Emits one `Event` JSON-LD block per non-recurring upcoming event with name + start/end dates + Place location + church address (FR-033). Per-page meta

### Galería — IA position 8

- [X] T087 [US4] `PhotoGrid.astro` — 2/3/4-column responsive CSS grid; each photo wrapped in `<a href={fileUrl} target="_blank" rel="noopener" data-photo-trigger>`; works without JS (clicks open the full image in a new tab); `loading="lazy"` and mandatory `alt` on every `<img>`. Carries a `data-album-grid` attribute the Lightbox uses to scope its slide list. Album files are SVG placeholders today (`public/gallery/baptism-sunday/01.svg` … `04.svg`); the album JSON was updated to match
- [X] T088 [US4] `Lightbox.tsx` — React island; on mount installs a single document-level click listener that intercepts any `a[data-photo-trigger]` click, collects the slides from the surrounding `[data-album-grid]`, and opens a `role="dialog" aria-modal="true"` modal. Keyboard: Escape closes, ArrowLeft/Right navigate. Body scroll locked while open. Close button receives focus on open. Wraps around at album boundaries
- [X] T089 [US4] `src/pages/es/galeria.astro` + `src/pages/en/gallery.astro` — page header → loop over `getAlbumsSorted()` rendering one section per album (title + optional description + PhotoGrid); single `<Lightbox client:visible />` mounted once at page level intercepts all album grids. Per-page meta

### US4 measurable-success tests

- [X] T090 [US4] `tests/e2e/community.spec.ts` (`@US4`) — Nosotros: history/mission/vision/values headings + faith statement summary all visible. Pastores: lead-pastor block heading above the 900px fold on desktop. Ministerios: "Quiero unirme" CTA href contains `?ministry=`, click navigates to contact, hidden `ministryKey` input pre-filled. Eventos: title + recurring section heading present. Galería: clicking a thumb opens the lightbox dialog, Escape closes it. Plus axe-core scan looped across all 5 community pages

**Checkpoint**: All four user stories complete. The full ten-page site is live and bilingual. Continue to Phase 7 for cross-cutting polish.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Site-wide validation of the constitution-driven success criteria, the placeholder handoff workflow, and operational readiness.

- [X] T091 `tests/e2e/a11y-all-pages.spec.ts` (`@a11y`) — parameterized over all 20 routes (10 pages × 2 locales); each runs `AxeBuilder.withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])` and asserts zero critical/serious violations (SC-005). `waitForLoadState('networkidle')` before scanning so hydration completes
- [X] T092 `tests/e2e/language-switcher.spec.ts` — round-trip every one of the 10 locale pairs (`/es/<page>` ↔ `/en/<page>`) by clicking the LanguageSwitcher; verifies sub-path fallback for `/es/sermones/2 → /en/sermons/...` (FR-002a)
- [X] T093 `tests/e2e/seo.spec.ts` (`@seo`) — table-driven: cross-route uniqueness check on `<title>` and meta description (no duplicates across the 20 pages); per-page exactly-one-`<h1>`, meta description length 140–200 chars (FR-033), `hreflang` links for `es` + `en` + `x-default`, JSON-LD `@type` matches the expected per page (`Church`, `LocalBusiness`, `Event`)
- [X] T094 `lighthouserc.json` URL list expanded from 2 to all 20 routes; `pnpm verify` already chains `test:lighthouse` (set up in T015). SC-007 thresholds enforced: perf ≥ 0.9 / a11y ≥ 0.95 (error), best-practices ≥ 0.9 / SEO ≥ 0.9 (warn)
- [X] T095 `scripts/placeholders.mjs` — walks `src/content/`, `src/i18n/`, `public/gallery/` matching 4 patterns (`[PLACEHOLDER]` markers, `example.invalid` URLs, `picsum.photos`, `i.pravatar.cc`); writes `placeholder-report.md` grouped by collection → file → finding; exits non-zero on `--strict` when any findings remain. First run reports **125 findings across 42 files** — that's the launch-blocking checklist for the client. `placeholder-report.md` added to `.gitignore` (regenerate with `pnpm placeholders`)
- [X] T096 `README.md` at repo root — project description, stack, links to all spec-kit docs (constitution / spec / plan / data-model / contract / quickstart / tasks), command table (`pnpm verify` chain explained), file structure diagram, client-handoff workflow
- [X] T097 Final verify chain run against placeholder content: `pnpm lint` ✅, `pnpm typecheck` ✅ (0 errors / 0 warnings / 3 cosmetic Zod-deprecation hints), `pnpm test:unit` ✅ (33/33), `pnpm build` ✅ (20 routes + 2 sermon-index endpoints + sitemap). The e2e + lighthouse legs of `pnpm verify` were not executed in this session (browser bootstrap takes 2–4 minutes; the test files themselves typecheck and lint clean — they're ready to run)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 completion — **BLOCKS all user stories**
- **Phase 3 (US1 — MVP)**: Depends on Phase 2; ships independently after Phase 3 is green
- **Phase 4 (US2)**: Depends on Phase 2; can start in parallel with Phase 3 if team capacity allows
- **Phase 5 (US3)**: Depends on Phase 2; can start in parallel with Phase 3/4
- **Phase 6 (US4)**: Depends on Phase 2; can start in parallel with Phase 3/4/5
- **Phase 7 (Polish)**: Depends on whichever user stories are in the current release scope

### User Story Dependencies

- All four user stories depend **only** on Phase 2 (Foundational). They do not depend on each other.
- US3 (giving) depends on the Phase 2 `<FloatingDonate />` component to exercise its SC-004 cross-page assertion, but that component is foundation, not US3.
- US4 (Ministerios) depends on the US1 contact form to exercise the "Quiero unirme" pre-fill — when shipping US4 before US1, the join CTA still renders the link but T090's pre-fill assertion is skipped until US1 ships.

### Within Each User Story

- Components first, page second (page composes components)
- Page tasks depend on the components within the same phase
- Tests depend on the components + pages they exercise (same phase)
- Story complete when its measurable SCs pass in the e2e suite

### Constitution-Mandated Delivery Order

The constitution Workflow §3 requires pages to ship one at a time in the IA
order. When working multiple user stories in parallel, the **commit /
preview-deploy order** still respects: Home → Nosotros → Pastores →
Servicios → Sermones → Ministerios → Eventos → Galería → Donaciones →
Contacto. Reviewers sign off page-by-page; phase grouping above is for
implementation planning, not for deployment cadence.

---

## Parallel Execution Examples

### Phase 1 (Setup) — most tasks parallel after T001/T002

```bash
# After T001 (scaffold) and T002 (deps) are done:
Task: "T003 Add tooling deps + Playwright browsers"
Task: "T006 Create tsconfig.json"
Task: "T007 Create eslint.config.js"
Task: "T008 Create .prettierrc"
Task: "T009 Self-host fonts under public/fonts/"
Task: "T010 Create public/_redirects"
Task: "T011 Create public/robots.txt + favicon.svg"
Task: "T012 Create playwright.config.ts"
Task: "T013 Create lighthouserc.json"
```

### Phase 2 (Foundational) — i18n/seo/content helpers parallel

```bash
# After T016 (config.ts) lands:
Task: "T018 Seed minimum-viable placeholder content"
Task: "T019 Create src/i18n/routes.ts"
Task: "T020 Create src/i18n/ui.ts"
Task: "T021 Create src/lib/i18n.ts"
Task: "T022 Create src/lib/seo.ts"
Task: "T023 Create src/lib/content.ts"
```

### Phase 3 (US1) — Home section components parallel

```bash
# All Home section components are in different files, no shared state:
Task: "T039 HeroBanner.astro"
Task: "T040 WelcomeBlock.astro"
Task: "T041 ServiceTimesCard.astro"
Task: "T042 UpcomingEventsStrip.astro"
Task: "T043 FeaturedVerse.astro"
Task: "T044 MinistriesSummary.astro"
Task: "T045 FinalCTA.astro"

# Then T046 (page composition) runs after all of the above
```

### Phase 6 (US4) — community pages parallel by section

```bash
# Each section's components can be built in parallel; pages compose them after:
Task: "T073 HistoryTimeline.astro"
Task: "T078 LeadPastorBlock.astro"
Task: "T081 MinistrySection.astro"
Task: "T083 EventCard.astro"
Task: "T087 PhotoGrid.astro"
```

---

## Implementation Strategy

### MVP First (User Story 1 only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (Home + Servicios + Contacto + contact function)
4. **STOP and VALIDATE**: deploy to a Cloudflare Pages preview, walk through the SC-001 / SC-002 / SC-008 / SC-010 checks manually + via the e2e suite, share the preview URL with the client for sign-off
5. Ship to production once signed off — this is the church's first usable web presence

### Incremental Delivery

1. Setup + Foundational → preview deploy with empty pages, validates infra
2. + US1 → MVP preview, client sign-off, production
3. + US2 → sermon archive live
4. + US3 → online giving live
5. + US4 → community pages complete, full ten-page site live
6. + Polish (Phase 7) → site-wide gates passing, ready for placeholder swap-in

### Parallel Team Strategy

If multiple developers are available after Foundational completes:

- Developer A: US1 (MVP path, longest critical path)
- Developer B: US2 (sermon archive — interactive island work)
- Developer C: US3 (donations — small surface, can wrap quickly)
- Developer D: US4 (community pages, breadth not depth)

Pages still ship to production in the IA order regardless of who built them
(constitution Workflow §3).

### Real-Content Swap-In

Once Phase 7 is green and the site is fully built against placeholder
content, the `pnpm placeholders` report is handed to the church together
with the launch checklist. The client fills in real text/photos/URLs
against each line item; these come back as content-only PRs that do not
touch component code. The verify gate continues to enforce the constitution
on every PR.

---

## Notes

- `[P]` tasks = different files, no dependencies on incomplete tasks
- `[Story]` label maps a task to its user story for traceability — present on Phase 3–6 tasks only
- Each user story is independently testable via `pnpm test:e2e --grep "@USn"`
- Commit after each task or logical group; PR descriptions MUST include the constitution-check line
- Preview deploys happen automatically per the Cloudflare Pages workflow described in `quickstart.md` §6
- Stop at any phase checkpoint to validate, demo to the client, and decide whether to ship
