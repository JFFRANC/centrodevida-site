# Phase 0 — Research & Decisions

This file records the technology and pattern choices made before
Phase 1 design. Each entry follows the format **Decision / Rationale /
Alternatives considered**. The `NEEDS CLARIFICATION` markers from the
spec's Assumptions section are resolved here unless explicitly deferred.

---

## R1. Build framework — Astro 5 over a React+Vite SPA

**Decision**: Use **Astro 5** as the build framework. React is integrated
via `@astrojs/react` and used **only** on interactive islands.

**Rationale**:

- Constitution Principle III + spec SC-010 mandate progressive
  enhancement: every page must render primary content with JavaScript
  disabled. A pure React SPA renders into an empty `<div>` at build
  time and fails this gate.
- Astro statically generates HTML for every route; React is sent to the
  browser only for islands marked `client:*`. This makes the
  zero-JS-by-default behavior the path of least resistance, not a
  discipline we have to enforce.
- Native i18n routing (`/en/...`, `/es/...`), Content Collections with
  Zod validation, and built-in `<Image>` optimization map directly onto
  the spec's bilingual + content-archive + a11y requirements without
  add-ons.
- Cloudflare Pages has first-class Astro support (`@astrojs/cloudflare`
  if SSR is ever needed; pure static otherwise).

**Alternatives considered**:

- **Pure React + Vite SPA (the `francode-site` pattern)** — fails
  Principle III; would require bolting on `vike`, `vite-react-ssg`, or a
  custom prerender step. More moving parts, less i18n support, weaker
  content layer.
- **Next.js (App Router with `output: 'export'`)** — works, but heavier,
  ships more JS by default, and the static-export path is a constrained
  subset of the framework.
- **SvelteKit** — first-class progressive enhancement, but introduces a
  framework the user does not currently work in (`francode-site` is
  React).
- **Hand-rolled HTML + Tailwind via Vite** — feasible for 10 pages but
  drops typed content, i18n routing helpers, and image optimization.
  The accumulated boilerplate beats Astro's footprint.

**Source notes**: Astro docs §i18n, §content-collections; Cloudflare
Pages framework guide for Astro.

---

## R2. Internationalization — Astro built-in i18n with path prefixes

**Decision**: Use Astro's built-in i18n routing with the **path-prefix**
strategy and `defaultLocale: 'es'`. Locales: `['es', 'en']`. Every page
exists at both `/es/<slug-es>` and `/en/<slug-en>`. Equivalent-page
mapping (e.g., `/es/sermones` ↔ `/en/sermons`) is handled by a small
table in `src/i18n/routes.ts`.

**Rationale**:

- Resolves clarification Q1 directly.
- Path-prefix gives independent SEO per language (each URL is
  separately crawlable), which is what FR-002a / FR-002b call for and
  which `hreflang` tags require.
- Default locale `es` reflects the brief's primary language and the
  user's project naming.

**Alternatives considered**:

- **Subdomains** (`en.example.org`) — heavier ops surface (DNS, certs).
- **Client-side toggle on shared URLs** — fails SEO because the same
  URL serves two pieces of content depending on cookie/JS. Rejected.
- **Auto-detect + redirect on root only** — keep it simple: `/` 302s to
  `/es/` server-side (via a `_redirects` rule on Cloudflare Pages); no
  Accept-Language sniffing in v1.

---

## R3. Content storage — Astro Content Collections over a CMS

**Decision**: Store all content as **Astro Content Collections** under
`src/content/`. Schemas defined in `src/content/config.ts` using Zod.
MDX/Markdown for prose-heavy entries (sermons, events, leader bios,
ministries, history), JSON for structured records (services, donation
methods, gallery album manifests, site info).

**Rationale**:

- Resolves clarification Q2 (static, no CMS, Git-managed).
- Type-safe at build time — invalid frontmatter fails the build before
  it can reach production.
- Bilingual entries are modeled as **separate files per locale**
  (`src/content/sermons/es/<slug>.md` and
  `src/content/sermons/en/<slug>.md`), linked by a stable `id` field
  in frontmatter. Avoids a brittle "translations: {}" hash inside one
  file.
- Aligns with the user's confirmed Git-as-CMS workflow on Cloudflare.

**Alternatives considered**:

- **Headless CMS (Sanity/Contentful/Decap)** — explicitly rejected by
  the user during Q2.
- **Loose JSON files outside Content Collections** — loses Zod typing
  and the auto-generated TypeScript types Astro exposes.

---

## R4. Styling system — TailwindCSS with custom theme tokens

**Decision**: TailwindCSS 3.x via `@astrojs/tailwind`. The theme is
overridden in `tailwind.config.mjs` to expose only the **Cálido y
familiar** palette (Q4) and the constitution's exact breakpoints. Raw
hex/rgb in author code is forbidden via an ESLint rule.

**Theme tokens** (initial; client may refine before launch):

- `colors.warmth.50/100/.../900` — warm cream → terracotta scale
- `colors.wood.50/.../900` — warm brown scale
- `colors.ink` — deep readable foreground
- `colors.surface` / `colors.surface-muted` — page backgrounds
- `colors.accent` — single accent for CTAs (gold/amber-leaning warm)
- `screens` — overridden to `{ sm: '375px', md: '768px', lg: '1024px',
  xl: '1280px' }` so the constitution's exact breakpoints are the only
  ones available
- `fontFamily.sans` (humanist sans for body) and `fontFamily.serif`
  (friendly serif for titles) — both self-hosted via `public/fonts/`
- `borderRadius` defaults bumped (no harsh square corners per Q4
  "soft rounded shapes")

**Rationale**:

- Encodes the constitution's "single token set in CSS custom properties"
  rule structurally — there is nowhere else to put a color.
- Mobile-first by default; breakpoints are constitution-exact.
- Same tool used in `francode-site`, so the user's mental model
  carries over.

**Alternatives considered**:

- **Plain CSS + custom properties** — works but enforcement is by
  review, not by tooling.
- **CSS-in-JS** — runtime JS cost violates Principle III.

---

## R5. Type pairing for "Cálido y familiar" — friendly serif + humanist sans

**Decision** (initial recommendation, swap-friendly):

- **Titles**: **Fraunces** (variable, friendly serif with optical sizing).
  Self-hosted from Google Fonts → `public/fonts/Fraunces-Variable.woff2`.
- **Body**: **Inter** (variable humanist sans). Already self-hosted in
  `francode-site` — the same `Inter-Variable.woff2` can be reused.

**Rationale**:

- Fraunces has high warmth and personality without being formal —
  matches Q4 direction. Variable axis means one font file, no FOIT/FOUT
  drama.
- Inter is battle-tested for body legibility at the 16 px+ floor the
  constitution mandates and the user already ships it elsewhere.
- Both fonts are SIL OFL licensed — no royalty concerns.

**Alternatives considered**:

- Playfair Display (titles) — strong but more formal/editorial than
  "cálido".
- Open Sans (body) — fine, but Inter has slightly tighter visual rhythm
  with a serif title pair.
- Spectral / Lora (titles) — close runners-up; Fraunces' variable axis
  edges them out.

---

## R6. Routing & equivalent-page mapping — table-driven

**Decision**: A small static table in `src/i18n/routes.ts` maps each
route segment between `es` and `en`. Used by `LanguageSwitcher.astro`
to compute the equivalent path on the other locale, and by Playwright
to assert FR-002a (round-trip language switching).

```ts
export const routeMap = {
  es: { home: '/es', about: '/es/nosotros', pastors: '/es/pastores',
        services: '/es/servicios', sermons: '/es/sermones',
        ministries: '/es/ministerios', events: '/es/eventos',
        gallery: '/es/galeria', giving: '/es/donaciones',
        contact: '/es/contacto' },
  en: { home: '/en', about: '/en/about', pastors: '/en/pastors',
        services: '/en/services', sermons: '/en/sermons',
        ministries: '/en/ministries', events: '/en/events',
        gallery: '/en/gallery', giving: '/en/giving',
        contact: '/en/contact' },
} as const;
```

**Rationale**: Hand-typed slugs let each language read naturally
(`/es/donaciones`, not `/es/giving`). One source of truth for both
the navbar generator and the language switcher.

**Alternatives considered**: Slug interpolation from a single key map
would also work but obscures the literal URL strings the SEO check
(SC-006) needs to validate.

---

## R7. Sermon archive — pagination via Astro `paginate()`

**Decision**: Use Astro's `paginate()` helper in
`src/pages/[lang]/sermons/[...page].astro` with `pageSize: 12`. Filter
state (series / book / date / preacher) lives in URL query params and
is consumed by a single React island (`SermonFilters.tsx`) that
re-renders the visible list client-side from a pre-built JSON index.

**Rationale**:

- 20–100 sermons at launch (Q5) → 2–9 paginated pages — no full-text
  search needed.
- Building a tiny static JSON index of `{ id, series, book, date,
  preacher }` (≤ ~10 KB compressed for 100 sermons) lets the filter
  island operate without round-trips, while the paginated routes
  remain crawlable and progressive-enhancement-safe.
- When the archive grows past ~500 sermons (deferred trigger), revisit
  with chunked metadata loads or a lightweight client search index
  (Pagefind / FlexSearch).

**Alternatives considered**:

- **Server-side filtering on every keystroke** — overkill for static
  hosting and would defeat caching.
- **Pagefind from day one** — adds a build step + bundle for a problem
  we don't have at this scale.

---

## R8. Donation page interaction — typed `kind` discrimination

**Decision**: Each donation method in `src/content/donation-methods/`
has a `kind: 'web-flow' | 'handle'` field (Zod-discriminated union, see
data-model.md). `DonationCard.astro` switches between two presentations:

- `web-flow` → renders an anchor `<a href={target} target="_blank"
  rel="noopener noreferrer">` styled as a primary button. If the entry
  has a `categoryDeepLinkTemplate`, the card exposes per-category
  deep-link buttons too.
- `handle` → renders the handle string verbatim plus a
  `CopyHandleButton.tsx` React island that performs the clipboard write
  and shows an `aria-live` confirmation. Brief instructions appear
  beneath.

**Rationale**: Mirrors the Q3 clarification exactly. Discriminated
union at the schema level means the build fails if a card is missing
its kind-appropriate fields.

**Alternatives considered**: A single uniform card layout with optional
fields → looser typing and a real risk of shipping a broken card
(e.g., a Zelle entry with a dangling external link).

---

## R9. Map embed — tap-to-load wrapper

**Decision**: Wrap the Google Maps iframe in `MapEmbed.astro` such that
on first render the user sees a static map placeholder image (alt text:
"Mapa de la ubicación de la iglesia") plus a "Ver en mapa" button that
swaps in the live iframe on click. The static placeholder uses Google's
Static Maps API or, for v1, a generic map illustration with the address
overlay (no API key required).

**Rationale**:

- Edge case in spec: "Map access on mobile data — embedded map should
  not auto-load if it consumes significant data."
- Avoids loading Google's SDK before the user expresses interest →
  measurably better Lighthouse perf and avoids cross-site cookies on
  initial visit (no need for a cookie banner just because the map
  exists).

**Alternatives considered**: Auto-load the iframe → costs ~100 KB+ JS
on every Contacto visit and triggers Google's cookies. Rejected.

---

## R10. Sermon / live-stream player embeds — same tap-to-load pattern

**Decision**: All third-party player embeds (YouTube, SoundCloud,
Spotify, YouTube Live, Facebook Live) share a single
`LazyEmbed.astro` wrapper that renders the platform's thumbnail (or a
generic play overlay) until tapped, then injects the real `<iframe>`.

**Rationale**: Same logic as R9 — performance, privacy, and Lighthouse
budget. Same wrapper is used by `SermonPlayer.tsx` (when client-side
features like progress tracking are eventually added) and the live
stream block on Servicios y Horarios.

---

## R11. Contact form delivery — Cloudflare Pages Function

**Decision**: Single endpoint at `POST /api/contact` implemented as
`functions/api/contact.ts`. The function:

1. Validates the JSON body against a Zod schema (the same one the
   client uses).
2. Rejects silently if the honeypot field is non-empty (per FR-022).
3. Sends an email to the church's designated inbox via a transactional
   email API (Resend / Mailgun / SendGrid — choice deferred to
   implementation phase; the function abstracts behind one
   `sendChurchInboxEmail` call).
4. Returns `{ ok: true }` on success or a structured error.

The contact form (`ContactForm.tsx`) submits via `fetch` when JS is
available and falls back to a standard `multipart/form-data` POST when
JS is disabled (Pages Function handles both content types).

**Rationale**: Smallest possible backend surface that still satisfies
FR-023 (visible confirmation, delivery to designated inbox) without a
third-party form provider that would land us in a privacy-disclosure
conversation. Progressive enhancement preserved by the form-action
fallback.

**Open item (deferred to /speckit-implement)**: Choice of transactional
email provider. Resend is the leading recommendation for low-volume,
developer-friendly transactional email on Cloudflare; final pick
depends on whether the church prefers a free tier or a paid SLA.

---

## R12. Analytics & cookie banner — deferred, opt-in scaffolded

**Decision**: Defer the analytics tooling choice. Scaffold an
`analytics.ts` module + a `CookieBanner.tsx` island that are both
**inactive by default**. When the church chooses an analytics tool
(recommendation: Cloudflare Web Analytics — cookieless, free, no
banner needed; or Plausible if more features required), enabling it is
a one-line env flag that mounts the banner if and only if the chosen
tool sets cookies.

**Rationale**: Constitution forbids analytics without a banner, but
forbids gratuitous banners on a site that doesn't track. The deferred
choice has no impact on the rest of the build. If the church picks
Cloudflare Web Analytics (the recommended path), no banner is needed —
the constraint is naturally satisfied.

---

## R13. Image strategy

**Decision**:

- All images go through Astro's `<Image>` component (sharp under the
  hood) for automatic resizing + AVIF/WebP variants + `srcset` (per
  Principle I).
- Initial photography is placeholders from `picsum.photos` /
  `i.pravatar.cc` (per the constitution).
- Real photos, when delivered, live under `src/assets/` (processed by
  Astro) with a separate `public/gallery/` for the lightbox archive
  (large already-optimized files served directly).
- Every image's `alt` attribute is mandatory in the typed component
  wrapper — TypeScript fails the build on omission.

**Rationale**: Aligns with Principle I (`srcset`), Principle II (alt
mandatory), and the constitution's image-source restriction.

---

## R14. Testing — Vitest + Playwright + Lighthouse CI

**Decision**:

- **Vitest** for unit tests on `lib/i18n.ts`, `lib/content.ts`,
  `lib/seo.ts`. Fast feedback for pure-function logic.
- **Playwright** for end-to-end tests, with `@axe-core/playwright`
  scanning every public route in both languages (SC-005). One spec
  per high-impact user story; one cross-cutting spec per
  constitution-driven SC.
- **Lighthouse CI** wired to the build artifact, with thresholds
  matching SC-007 (perf ≥ 90, a11y ≥ 95). Budget files capture the
  payload limits in §Performance Goals.

**Rationale**: SC-005 / SC-007 / SC-010 are explicit, measurable
criteria; without automation they degrade. Playwright is the obvious
fit for a static site (no special framework support needed) and the
axe-core integration covers a11y better than any Astro-specific tool.

**Alternatives considered**: Cypress (heavier install, no axe
integration as clean), unit-only tests (skip the SCs that demand
browser behavior).

---

## R15. Deferred — items intentionally not decided here

The following are deferred to **Phase 2 (`/speckit-tasks`)** or
**`/speckit-implement`** because they don't gate the design:

- Exact Tailwind color hex values (palette tuning happens with the
  client's brand input).
- Final logo file + favicon set (delivered by client per spec
  Assumptions).
- Transactional email provider for the contact function (R11).
- Analytics provider choice (R12).
- Specific donation platform list and handles (delivered by client).
- Sermon hosting platform choice (YouTube vs SoundCloud vs Spotify) —
  the embed wrapper (R10) is platform-agnostic.
- Live stream platform choice (same wrapper handles it).

None of these items block Phase 1 design or task generation.
