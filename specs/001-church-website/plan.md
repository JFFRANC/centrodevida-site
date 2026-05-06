# Implementation Plan: Church Website (Centro de Vida, Brenham TX)

**Branch**: `001-church-website` | **Date**: 2026-05-02 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-church-website/spec.md`

## Summary

Ship a bilingual (EN + ES, path-prefixed) static website for a christian
church in Brenham, Texas. Ten content pages (Inicio / Nosotros / Pastores
/ Servicios / Sermones / Ministerios / Eventos / Galería / Donaciones /
Contacto) plus global header, footer, and a persistent quick-donate
affordance. Mobile-first, WCAG 2.1 AA, progressive-enhancement, no PCI
scope, no admin UI: content is structured data files in Git, deployed to
Cloudflare via push.

**Technical approach**: Astro 5 (content-driven static site generator
with React islands) + Tailwind CSS for the design system + TypeScript
throughout + Cloudflare Pages for hosting + a single Cloudflare Pages
Function for the contact form. Astro's native i18n routing produces the
`/en/...` and `/es/...` URL space; Astro Content Collections (Zod-typed)
are the storage layer for sermons, events, ministries, leaders, services,
donation methods, and gallery albums. React is used **only** on the
handful of interactive islands (sermon filters, photo lightbox, donation
copy-to-clipboard, contact form, mobile menu) so JS payload stays
minimal and the site remains useful with JS disabled.

## Technical Context

**Language/Version**: TypeScript 5.4 (strict), Node 20 LTS for the
build; all runtime code is browser-targeted.
**Primary Dependencies**: Astro 5.x, @astrojs/react, @astrojs/tailwind,
@astrojs/sitemap, React 19, Tailwind CSS 3.x, Zod (via Astro Content
Collections), sharp (Astro `<Image>` backend).
**Storage**: File-system content collections under `src/content/` —
Markdown/MDX for prose-heavy entries (sermons, events, ministry pages,
leader bios, history) and JSON/YAML for structured records (services,
donation methods, gallery albums). No database, no CMS, no admin UI.
**Testing**:
  - Vitest for unit tests on i18n helpers and content utilities.
  - Playwright + axe-core for end-to-end tests including automated a11y
    scans on every page (per SC-005).
  - Lighthouse CI for SC-007 (perf ≥ 90, a11y ≥ 95) gated in CI.
**Target Platform**: Cloudflare Pages (static asset serving) + a single
Cloudflare Pages Function (`/functions/api/contact.ts`) for the contact
form POST handler. Browsers: latest two versions of Chrome / Safari /
Firefox / Edge, iOS Safari 15+, Chrome on Android 10+.
**Project Type**: Web application — content-driven static site with one
edge function for form delivery.
**Performance Goals**: Lighthouse mobile performance ≥ 90, accessibility
≥ 95 (SC-007). Initial page payload (HTML + critical CSS + first image)
under 150 KB compressed on Home, Servicios, and Contacto. Time-to-Interactive
under 2 s on a 3G-equivalent connection (Edge dashboard).
**Constraints**:
  - Pages MUST render full primary content with JavaScript disabled
    (constitution Principle III; SC-010). Drives the choice of Astro
    over a pure React SPA.
  - No third-party request fired before user interaction except the
    self-hosted webfont and a single sitemap-referenced canonical
    asset. Map embeds, sermon player embeds, and live-stream embeds
    use a tap-to-load wrapper.
  - No real contact data hardcoded; all client-supplied content lives
    in clearly-flagged placeholder blocks per the constitution.
  - Bilingual SEO: every page emits `<html lang>` plus `hreflang` link
    tags pointing to its cross-language counterpart.
**Scale/Scope**:
  - 10 content pages × 2 languages = 20 page routes at launch.
  - Sermon archive: 20–100 entries at launch, weekly publish cadence
    (per Q5 clarification). 12 cards per page → 2–9 paginated routes
    per language.
  - Event calendar: low double-digit upcoming events at launch.
  - Gallery: handful of albums, ~50–500 photos total expected within
    year 1.
  - Daily traffic at launch is unknown but expected to be low hundreds;
    Cloudflare's free tier and global CDN absorb this without sizing
    concern.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Evaluating against `.specify/memory/constitution.md` v1.0.0.

| Principle / Constraint | Status | How this plan satisfies it |
|---|---|---|
| **I. Mobile-First Responsive Design (NON-NEGOTIABLE)** | ✅ PASS | Tailwind config rewrites the default breakpoint scale to `sm: 375px / md: 768px / lg: 1024px / xl: 1280px` so the constitution's exact breakpoints become the only ones available to author. A `min-h-[44px] min-w-[44px]` utility is added for hit targets. Body text base is `text-base` (16 px). |
| **II. Accessibility WCAG 2.1 AA (NON-NEGOTIABLE)** | ✅ PASS | Astro emits semantic HTML by default. ESLint runs `eslint-plugin-jsx-a11y` against React islands. Playwright + axe-core scans every public route in CI. Focus-visible utilities are part of the global token set. All images go through Astro's `<Image>` requiring an explicit `alt`. |
| **III. Performance & Progressive Enhancement** | ⚠ PASS WITH JUSTIFICATION | Astro ships zero JS for static pages by default. React is loaded only on islands (`client:idle`/`client:visible`). The choice of Astro over a pure React SPA is the justified divergence from the user-cited `francode-site` reference — see Complexity Tracking row 1. |
| **IV. Semantic SEO Foundation** | ✅ PASS | Each Astro page sets `<title>` and `<meta name="description">` via the `BaseLayout` props. `@astrojs/sitemap` generates `sitemap.xml`. Bilingual `hreflang` link tags emitted by the layout. JSON-LD blocks for `Church`, `LocalBusiness`, and `Event` injected via reusable layout slots. |
| **V. Warm Voice & Brand Coherence** | ✅ PASS | `tailwind.config.mjs` encodes the **Cálido y familiar** palette and type pairing (Q4 confirmation) as the only colors/fonts available. Ad-hoc hex/font references are forbidden by an ESLint rule (`no-restricted-syntax` matching inline style attributes with raw hex). |
| **No third-party lib without justification** | ✅ PASS | Every dependency is listed in Complexity Tracking with a one-line rationale. |
| **No real contact data hardcoded** | ✅ PASS | All such fields render from `src/content/site/info.json` which ships with `<!-- PLACEHOLDER -->` markers; CI fails on any literal phone/email pattern in source files. |
| **No copyrighted imagery** | ✅ PASS | All initial imagery comes from `picsum.photos` / `i.pravatar.cc` per the constitution; placeholders are wrapped in a single `<PlaceholderImage>` component to make replacement obvious. |
| **No silent backend** | ✅ PASS | One Cloudflare Pages Function (`/functions/api/contact.ts`) is declared explicitly here and documented in `contracts/contact-form.md`. |
| **Cookie banner if analytics** | ⏸ DEFERRED | Analytics tooling is not chosen at this phase (deferred per Q-summary). When the church picks a tool, a cookie-banner island ships with the same PR. |

**Result**: PASS. The single ⚠ row is recorded in the Complexity Tracking
table below and is the *only* deviation from the constitution.

## Project Structure

### Documentation (this feature)

```text
specs/001-church-website/
├── plan.md                # This file
├── research.md            # Phase 0 — tech decisions + alternatives evaluated
├── data-model.md          # Phase 1 — Zod schemas for all content collections
├── quickstart.md          # Phase 1 — local dev + first publish loop
├── contracts/
│   └── contact-form.md    # Phase 1 — POST contract for /api/contact
├── checklists/
│   └── requirements.md    # From /speckit-specify
└── tasks.md               # Phase 2 — produced by /speckit-tasks
```

### Source Code (repository root)

```text
centrodevida/
├── astro.config.mjs           # Astro config: i18n, integrations, Cloudflare adapter, sitemap
├── tailwind.config.mjs        # Cálido y familiar tokens, breakpoints, type pairing
├── tsconfig.json              # TS strict
├── package.json
├── playwright.config.ts
├── lighthouserc.json          # CI gate: perf ≥ 90, a11y ≥ 95
├── eslint.config.js           # astro-eslint-parser + jsx-a11y + custom no-raw-color rule
├── .prettierrc
├── public/
│   ├── fonts/                 # self-hosted woff2 (constitution: no external font CDN)
│   ├── favicon.svg
│   ├── robots.txt
│   └── _redirects             # Cloudflare Pages: '/' -> '/es/' (or chosen default lang)
├── functions/
│   └── api/
│       └── contact.ts         # Cloudflare Pages Function: POST contact form
├── src/
│   ├── content/               # Astro Content Collections (the content "DB")
│   │   ├── config.ts          # Zod schemas — see data-model.md
│   │   ├── site/
│   │   │   └── info.json      # Address, phone, email, social handles (PLACEHOLDERs)
│   │   ├── services/          # Weekly worship times — JSON entries
│   │   ├── sermons/           # MDX or MD per sermon, frontmatter typed by Zod
│   │   ├── events/            # MDX, with date + recurrence flag
│   │   ├── ministries/        # MD per ministry
│   │   ├── leaders/           # MD per pastor / leader
│   │   ├── donation-methods/  # JSON per method (kind, target, categories)
│   │   ├── albums/            # JSON manifest per album, points to /public/gallery/...
│   │   └── pages/             # Long-form page copy (history, mission, faith statement)
│   ├── i18n/
│   │   ├── ui.ts              # Translation table for chrome (nav labels, CTAs, etc.)
│   │   └── routes.ts          # EN ↔ ES route equivalence map
│   ├── components/
│   │   ├── global/
│   │   │   ├── Navbar.astro
│   │   │   ├── MobileMenu.tsx          # React island — closes on nav, hamburger
│   │   │   ├── LanguageSwitcher.astro  # static, server-rendered links
│   │   │   ├── Footer.astro
│   │   │   ├── FloatingDonate.astro
│   │   │   ├── BackToTop.astro         # CSS-only scroll-snap fallback
│   │   │   └── CookieBanner.tsx        # island — only mounted if analytics enabled
│   │   ├── home/                       # HeroBanner, WelcomeBlock, UpcomingEventsStrip,
│   │   │                               # ServiceTimesCard, FeaturedVerse,
│   │   │                               # MinistriesSummary, FinalCTA
│   │   ├── about/                      # HistoryTimeline, MissionVision, ValueCard,
│   │   │                               # FaithStatementAccordion (island)
│   │   ├── pastors/                    # LeadPastorBlock, LeadershipGrid, LeaderCard
│   │   ├── services/                   # ServiceTable, LiveStreamEmbed (tap-to-load),
│   │   │                               # NewVisitorGuide
│   │   ├── sermons/                    # SermonCard, SermonFilters.tsx (island),
│   │   │                               # SermonPlayer.tsx (island, lazy embed),
│   │   │                               # Pagination.astro
│   │   ├── ministries/                 # MinistrySection, JoinCTA (deep-links to contact)
│   │   ├── events/                     # EventCard, EventList, RecurringEvents
│   │   ├── gallery/                    # PhotoGrid, Lightbox.tsx (island)
│   │   ├── donations/                  # DonationCard.astro (variants by `kind`),
│   │   │                               # CopyHandleButton.tsx (island), CategoryLegend
│   │   └── contact/                    # ContactForm.tsx (island, progressive),
│   │                                   # MapEmbed.astro (tap-to-load wrapper)
│   ├── layouts/
│   │   ├── BaseLayout.astro            # <html lang>, OG, hreflang, JSON-LD slot
│   │   └── PageLayout.astro            # Adds Navbar/Footer/FloatingDonate
│   ├── pages/                          # Astro file-based routing → builds 20 routes
│   │   ├── index.astro                 # Lang detection → 302 to /es/ or /en/
│   │   ├── en/
│   │   │   ├── index.astro
│   │   │   ├── about.astro
│   │   │   ├── pastors.astro
│   │   │   ├── services.astro
│   │   │   ├── sermons/
│   │   │   │   ├── index.astro         # First page of the archive
│   │   │   │   └── [...page].astro     # Astro `paginate()` over sermon collection
│   │   │   ├── ministries.astro
│   │   │   ├── events.astro
│   │   │   ├── gallery.astro
│   │   │   ├── giving.astro
│   │   │   └── contact.astro
│   │   └── es/                         # Mirrors /en/ with Spanish slugs
│   │       ├── index.astro
│   │       ├── nosotros.astro
│   │       ├── pastores.astro
│   │       ├── servicios.astro
│   │       ├── sermones/
│   │       │   ├── index.astro
│   │       │   └── [...page].astro
│   │       ├── ministerios.astro
│   │       ├── eventos.astro
│   │       ├── galeria.astro
│   │       ├── donaciones.astro
│   │       └── contacto.astro
│   ├── styles/
│   │   └── global.css                  # Tailwind base + custom CSS custom properties
│   ├── lib/
│   │   ├── seo.ts                      # title/desc/og/jsonld helpers
│   │   ├── i18n.ts                     # locale path utilities, equivalent-page mapper
│   │   ├── content.ts                  # collection sorting/pagination helpers
│   │   └── analytics.ts                # opt-in stub; enabled via env var
│   └── env.d.ts
└── tests/
    ├── e2e/                            # Playwright + axe-core
    │   ├── home.spec.ts                # SC-001 / SC-002 mobile timing checks
    │   ├── sermons.spec.ts             # SC-003 + filter behavior
    │   ├── donations.spec.ts           # SC-004 + copy-to-clipboard + deep-link
    │   ├── contact.spec.ts             # SC-008 + honeypot + label/error flow
    │   ├── language-switcher.spec.ts   # FR-002a equivalent-page mapping
    │   ├── progressive-enhancement.spec.ts  # SC-010 (JS disabled run)
    │   └── a11y-all-pages.spec.ts      # SC-005 — axe scan of every route × lang
    └── unit/
        ├── i18n.test.ts                # locale path utilities + route equivalence
        ├── content.test.ts             # pagination helpers, sermon filter logic
        └── seo.test.ts                 # title/desc length budgets, JSON-LD shape
```

**Structure Decision**: Single Astro project at the repository root with
file-based routing (no separate `frontend/` + `backend/` split). The one
server-side surface is the Cloudflare Pages Function under `functions/`,
which is a sibling of `src/` per the Cloudflare convention — not a
separate backend project. Tests live alongside the app under `tests/`
since this is a small repo that benefits from co-location.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| **Astro framework + React-on-islands instead of the user-referenced React+Vite SPA pattern from `francode-site`** | The constitution mandates progressive enhancement (Principle III) and SC-010 requires every page to render primary content without JavaScript. A pure React+Vite SPA renders into an empty `<div id="root">` at build time and *cannot* meet this without bolting on a server renderer or SSG plugin. Astro is purpose-built for content-driven static sites with optional client-side interactivity, gives us i18n routing and Content Collections out of the box, and ships zero JS by default. We still author interactive components in React (the `francode-site` mental model), so the ramp-up cost for the user is low. | A pure SPA fails the constitution. Adding `vike` or `vite-react-ssg` to retrofit SSG onto a Vite+React SPA reaches the same outcome but with more configuration surface, weaker i18n support, no native content collections, and a less-tested toolchain for a 20-route bilingual site. Astro is the lower-complexity path to satisfying the same constraint. |
| **TailwindCSS** | Encodes the **Cálido y familiar** palette and the constitution's exact breakpoints as the only design tokens authors can reach for. Cuts the cost of the constitution's "one shared token set" rule from "code review vigilance" to "the linter rejects ad-hoc hex". Same tool used in the `francode-site` reference. | Hand-rolled CSS variables would work but require more enforcement to prevent drift; CSS-in-JS adds JS payload that conflicts with Principle III. |
| **React (only on interactive islands)** | Sermon filters, photo lightbox, copy-to-clipboard on donation handles, the contact form, and the mobile menu need stateful interactivity. React is what the user already writes (`francode-site`), so reaches for the most familiar pattern. | Vanilla JS islands would also work but reduce code reuse with the user's existing project knowledge. Svelte/Solid would be lighter at runtime but introduce a new framework. |
| **Cloudflare Pages Function (single endpoint: contact form)** | The site otherwise has no backend, but the contact form must deliver to the church inbox and protect against spam (FR-022, FR-023). A single edge function is the minimum-surface way to do this on Cloudflare without a third-party form service. | A third-party form service (Formspree, Web3Forms) would work but adds an external dependency we don't control and a privacy footprint we'd have to disclose in a cookie/privacy notice. One self-hosted edge function keeps the church in control of the inbox path. |
| **Playwright + axe-core + Lighthouse CI** | SC-005 (a11y AA on every page), SC-007 (Lighthouse ≥ 90/95), and SC-010 (progressive enhancement) are *measurable* success criteria. Without automation they degrade to "best effort". | Manual audits at PR time miss regressions and don't scale to 20 routes × 2 languages. |
