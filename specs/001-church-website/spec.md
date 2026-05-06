# Feature Specification: Church Website (Centro de Vida, Brenham TX)

**Feature Branch**: `001-church-website`
**Created**: 2026-05-02
**Status**: Draft
**Input**: User description: "Sitio web institucional para una iglesia cristiana ubicada en Brenham, Texas. Doble función: evangelización/bienvenida para visitantes nuevos y recurso práctico para la congregación existente. 10 páginas (Inicio, Nosotros, Nuestros Pastores, Servicios y Horarios, Sermones, Ministerios, Eventos, Galería, Donaciones, Contacto), componentes globales (header, footer, botón flotante de donación), responsive mobile-first y accesibilidad WCAG 2.1 AA."

## Clarifications

### Session 2026-05-02

- Q: Site language scope → A: Bilingual EN + ES with path prefixes (`/en/...`, `/es/...`) and a header language switcher
- Q: Content management approach → A: Static site, content in source control (Git), no CMS — deployed via Git → Cloudflare. Tech stack mirrors the user's existing `francode-site` project (Vite + React + Tailwind). Tech-stack details belong in `plan.md`; this spec records only the user-visible decision: no admin UI, no payment processing, no server-side state on the church's site
- Q: Donations page interaction model → A: Hybrid action cards — web-flow methods (Tithe.ly, PayPal) get a "Donar ahora" button that deep-links to the platform; handle-based methods (Zelle, Venmo) get a copy-to-clipboard handle plus brief instructions
- Q: Visual design direction → A: Cálido y familiar — warm earth/wood tones, generous photography of real people, soft rounded shapes, friendly serif/sans pairing, conversational density
- Q: Sermon archive launch volume + cadence → A: 20–100 sermons at launch with a weekly publish cadence; pagination + four-axis filtering is sufficient, full-text search is a future enhancement

## User Scenarios & Testing *(mandatory)*

### User Story 1 — First-Time Visitor Decides to Attend (Priority: P1)

A person new to Brenham searches for a Spanish/English-speaking church on their
phone. They land on the site, immediately understand who the church is, see
when services happen, see how to get there, and feel welcomed enough to plan a
visit this Sunday.

**Why this priority**: This is the church's primary stated goal — the site
exists first as an evangelism and welcome tool. Without this flow, the site
fails its core purpose. It is also the smallest, most testable MVP slice.

**Independent Test**: A reviewer with no prior knowledge of the church opens
the site on a 375 px mobile viewport and, within 60 seconds, can answer:
(a) what is the church called, (b) what time is the next service, (c) where
is it, (d) how do I contact them. The reviewer can complete this without
scrolling past three screen-heights on Home or visiting more than two
additional pages.

**Acceptance Scenarios**:

1. **Given** a first-time visitor on mobile, **When** they land on Home,
   **Then** they see within the first viewport: the church name/logo, a
   warm welcome headline, and a primary CTA ("Visítanos este domingo" or
   equivalent) that leads to service times.
2. **Given** the visitor is on Home, **When** they scroll, **Then** they
   encounter weekly service times, a brief welcome paragraph, 2–3 upcoming
   events, and a closing call to action — in that visual hierarchy.
3. **Given** the visitor opens "Servicios y Horarios", **When** the page
   loads, **Then** they see all weekly services (day, time, name, language)
   and a "Qué esperar como visitante nuevo" section that addresses parking,
   dress code, and arrival.
4. **Given** the visitor opens "Contacto", **When** the page renders,
   **Then** they see the physical address, an embedded map, the phone
   number, the email, and a working contact form.

---

### User Story 2 — Returning Member Catches Up on Sermons (Priority: P2)

An existing member who missed last Sunday's service opens the site to watch
or listen to the sermon. They want to find the most recent sermon quickly,
play it directly on the page, and optionally browse the archive by series,
book of the Bible, date, or preacher.

**Why this priority**: Sermons are the highest-frequency reason the existing
congregation returns to the site. After visitor conversion (P1), keeping
the existing community engaged is the second-most-load-bearing function.

**Independent Test**: A reviewer opens the Sermones page directly and can:
(a) see the most recent sermon at the top with title, date, and preacher,
(b) play it without leaving the page, (c) filter the archive by at least
two of {series, book, date, preacher}, and (d) navigate to older sermons
through pagination or progressive load.

**Acceptance Scenarios**:

1. **Given** a member on Sermones, **When** the page loads, **Then** the
   most recent sermon appears first with its thumbnail, title, date,
   preacher, duration, and a play control.
2. **Given** the member wants to find a series, **When** they apply a
   filter (series / book / date / preacher), **Then** the visible sermon
   list updates to match without a full page reload.
3. **Given** the member taps Play on a sermon card, **When** the player
   activates, **Then** audio or video begins inline (or in an embedded
   player from the church's chosen platform) without redirecting away.

---

### User Story 3 — Member or Visitor Gives Online (Priority: P3)

A person — either a regular giver or a first-time donor moved by a service
— wants to give a tithe or special offering from their phone in under one
minute, without friction.

**Why this priority**: Online giving is the church's primary revenue
channel for digital users. It must be reachable from every page (the
floating donation button) and the donation flow itself must be unblocked.

**Independent Test**: A reviewer can, from any page on the site, reach the
donation flow in one tap, see the available giving methods clearly labeled
(tithe / general offering / missions / special projects), and complete a
handoff to the church's payment platform within ~30 seconds.

**Acceptance Scenarios**:

1. **Given** a visitor on any page on mobile, **When** they look for a way
   to give, **Then** a persistent floating "Donar" affordance is visible
   without scrolling and tapping it routes to the Donaciones page.
2. **Given** the visitor is on Donaciones, **When** the page loads,
   **Then** they see a brief explanation of the church's stewardship
   purpose, a clear list of accepted methods (e.g., Tithe.ly / PayPal /
   Zelle / Venmo), giving categories, and a primary CTA button that
   initiates the transaction (external platform handoff or embedded form).
3. **Given** the visitor selects a giving method, **When** they tap the
   primary CTA, **Then** they are handed off to a working payment surface
   (the church's chosen platform) without dead links or 404s.

---

### User Story 4 — Visitor or Member Explores Community (Priority: P4)

A visitor or member wants to learn more deeply about the church: who the
pastors are, the history and beliefs of the congregation, what ministries
they could join, what's coming up on the calendar, and what church life
looks like through photos.

**Why this priority**: These pages reinforce the relationship after the
initial visit decision (P1) and provide pathways into community
participation. They are essential to the full site experience but are not
required for the minimum viable launch.

**Independent Test**: A reviewer can navigate from Home to each of the
following and find substantial, non-empty content with the section
structure described: Nosotros (history, mission/vision, values, optional
faith statement), Nuestros Pastores (lead pastor + leadership grid),
Ministerios (one section per active ministry with leader, schedule, and
"Quiero unirme" CTA), Eventos (calendar/list view + recurring annual
events), Galería (album-grouped lightbox grid).

**Acceptance Scenarios**:

1. **Given** the visitor opens Nuestros Pastores, **When** the page
   renders, **Then** the lead pastor's photo, name, biography, and
   personal verse/quote are visible above the fold on desktop and within
   the first two screen-heights on mobile, followed by a leadership grid.
2. **Given** the visitor opens Ministerios, **When** they scroll,
   **Then** each active ministry shows its name, description, leader,
   meeting schedule, and a "Quiero unirme" CTA that pre-fills the
   contact form with the ministry of interest.
3. **Given** the visitor opens Eventos, **When** the page loads,
   **Then** they see a calendar or list of upcoming events plus a
   dedicated section for recurring annual activities (Retiro anual,
   Semana Santa, Campaña de Navidad, etc.).
4. **Given** the visitor opens Galería, **When** they tap a photo,
   **Then** a lightbox opens with the full image and album navigation;
   off-viewport images load lazily.

---

### Edge Cases

- **JavaScript disabled or fails**: All navigation, content reading, the
  contact form (graceful POST), and the donation handoff link must work
  without JavaScript. Sermon player and image lightbox may degrade to a
  direct link/full-page image view.
- **Slow or unreliable connection**: Lazy-loaded images must not block
  initial paint. The page is usable as text within 3 seconds on a
  3G-equivalent connection (target).
- **Sermon platform outage** (YouTube/SoundCloud/etc. down): The sermon
  card still shows metadata (title, date, preacher) and an outbound link
  to the source platform, even if the embedded player fails to render.
- **Empty states**: A user lands on Sermones, Eventos, or Galería with no
  content yet → each page shows a friendly placeholder message rather
  than a broken layout (e.g., "Próximamente publicaremos…").
- **Form spam**: Contact form is hit by a bot → honeypot field triggers
  silent rejection without confusing the legitimate user.
- **Broken external integration**: Map, donation, or live-stream embed
  fails to load → fallback content (textual address, donation method
  list, "Ver en YouTube" link) replaces the embed.
- **Map access on mobile data**: Embedded map should not auto-load if it
  consumes significant data; provide a "Ver en mapa" tap-to-load
  affordance where feasible.
- **Long sermon archive**: Archive must paginate or progressively load;
  user must never have to wait for hundreds of sermons to render at once.
- **First-load on a screen reader**: Skip-to-main-content link must be
  the first focusable element; nav landmarks must be announced correctly.

## Requirements *(mandatory)*

### Functional Requirements

**Information architecture & navigation**

- **FR-001**: The site MUST present exactly the ten pages defined in the
  brief — Inicio, Nosotros, Nuestros Pastores, Servicios y Horarios,
  Sermones, Ministerios, Eventos, Galería, Donaciones, Contacto — each
  reachable from the global navigation.
- **FR-002**: The header MUST contain the church logo (left, linked to
  Inicio), the primary navigation (horizontal on desktop, hamburger on
  mobile), a visible language switcher (EN / ES), and a prominent CTA
  button ("Visítanos" or "Donar" — final label confirmed at content
  load).
- **FR-002a**: The site MUST publish all pages bilingually under
  path-prefixed URLs (`/en/...` and `/es/...`). The language switcher
  MUST navigate to the equivalent page in the other language preserving
  the user's current location (e.g., `/en/sermons` ↔ `/es/sermones`),
  falling back to the language home if no equivalent exists.
- **FR-002b**: Each page MUST declare its language via the `<html lang>`
  attribute and emit `hreflang` link tags pointing to its
  cross-language counterpart for SEO.
- **FR-003**: The header MUST visibly indicate the active page in the
  navigation.
- **FR-004**: The header MUST become opaque with a soft shadow on scroll
  to remain legible over page content.
- **FR-005**: The mobile hamburger menu MUST close automatically when the
  user activates a navigation link.
- **FR-006**: The footer MUST contain on every page: logo, physical
  address, phone, summarized service schedule, secondary navigation
  covering all ten pages, social icons with `aria-label`, copyright line,
  and the church's mission line or anchor verse.
- **FR-007**: A persistent "Donar" affordance (floating or fixed) MUST be
  visible on every page on mobile and link directly to Donaciones.
- **FR-008**: Long pages MUST provide a "Volver arriba" affordance
  visible after the user scrolls past the first viewport.

**Page-level content requirements**

- **FR-010**: Inicio MUST present, in this order: hero with full-bleed
  image + headline + tagline + primary CTA, welcome paragraph, 2–3
  upcoming-event cards, weekly service schedule block, featured Bible
  verse with distinct visual treatment, ministries summary (3–4 icons +
  names), closing CTA block.
- **FR-011**: Nosotros MUST present: history narrative (optional visual
  timeline), mission and vision in distinct visual treatments, 3–7 core
  values as cards or icons with brief descriptions, and an optional
  faith statement (collapsible accordion or standalone section).
- **FR-012**: Nuestros Pastores MUST present the lead pastor (high-res
  photo, full name, biography covering training/calling/family/ministry,
  personal verse or quote) and a leadership grid (photo, name, role) for
  additional leaders.
- **FR-013**: Servicios y Horarios MUST present a table or card layout
  listing each service (day, time, name, language), an embedded live
  stream or link to the church's chosen streaming platform, and a "qué
  esperar" guide for new visitors covering arrival, parking, and dress
  code.
- **FR-014**: Sermones MUST provide filtering by series, book of the
  Bible, date, and preacher; render sermon cards with thumbnail, title,
  date, preacher, duration, play, and download (where available); embed
  the church's chosen player; and paginate or progressively load older
  sermons. Page size MUST default to a value that keeps the initial
  payload light (e.g., 12 cards/page) given a launch archive of
  20–100 sermons growing weekly. Full-text search is **not** in v1
  scope — filtering is the only discovery mechanism.
- **FR-015**: Ministerios MUST present one section per active ministry
  (name, description, leader, meeting schedule, optional photo) and a
  "Quiero unirme" CTA per ministry that links to the contact form with
  the ministry of interest pre-selected.
- **FR-016**: Eventos MUST present a calendar (month or list view),
  event cards (image, title, date/time, location, brief description),
  optional registration buttons per event, and a dedicated section for
  recurring annual events.
- **FR-017**: Galería MUST present a grid of photos grouped by album or
  event, with a lightbox on click and lazy loading on every image; album
  or category labels MUST be visible.
- **FR-018**: Donaciones MUST present the stewardship purpose paragraph,
  one card per accepted method, the giving categories (diezmo / ofrenda
  general / misiones / proyectos especiales), and an optional
  transparency note. No payment processing happens on the site.
- **FR-018a**: Each donation method card MUST present a one-tap action
  appropriate to its kind:
  - **Web-flow methods** (e.g., Tithe.ly, PayPal): a primary "Donar
    ahora" button that opens the platform's giving URL in a new tab.
    Where the platform supports preselecting a category, the deep link
    SHOULD pass it through.
  - **Handle-based methods** (e.g., Zelle, Venmo): the church's handle
    displayed verbatim, a "Copiar" button that copies the handle to
    the clipboard with a confirmation toast, and a 1–2 sentence
    instruction on how to send from the donor's banking or app.
- **FR-018b**: Each donation method card MUST visibly indicate which
  giving categories that method supports (full set vs. subset) so
  donors can pick the right method for missions, special projects, etc.
- **FR-019**: Contacto MUST present a contact form (name, email, phone
  optional, message), an embedded map of the church location, the
  physical address, phone, email, office hours, and social-media icon
  links.

**Forms & contact**

- **FR-020**: The contact form MUST validate inputs in real time with
  clear, accessible error messages.
- **FR-021**: Each form input MUST use an explicit `<label>` element;
  placeholder text MUST NOT substitute for a label.
- **FR-022**: The contact form MUST include at minimum a honeypot field
  for spam protection.
- **FR-023**: The contact form MUST display a visible confirmation
  message after a successful submission and route the message to the
  church's designated email destination.
- **FR-024**: The "Quiero unirme" links from Ministerios MUST pre-fill
  the contact form with the source ministry so the church knows which
  group the inquiry refers to.

**Accessibility, responsive, performance, SEO** (constitution-aligned)

- **FR-030**: All pages MUST meet WCAG 2.1 Level AA: semantic landmarks,
  `aria-label` on icon/text-less controls, focus visible on every
  interactive element, descriptive `alt` on every image, color contrast
  ≥ 4.5:1 for body text and ≥ 3:1 for large text, captions supported on
  any video the church publishes.
- **FR-031**: All pages MUST be designed mobile-first starting at a
  375 px viewport with breakpoints at 768 / 1024 / 1280 px; interactive
  targets MUST be ≥ 44×44 px; body text MUST never be smaller than
  16 px on mobile.
- **FR-032**: Off-viewport images MUST lazy-load. The site MUST remain
  navigable and readable with JavaScript disabled (progressive
  enhancement).
- **FR-033**: Each page MUST have a unique `<title>` and unique
  `<meta name="description">` (150–160 chars), exactly one `<h1>`, a
  correct heading hierarchy, human-readable URLs (`/nosotros`,
  `/sermones`, `/eventos`, `/contacto`, etc.), Open Graph tags, and
  Schema.org structured data (Church, LocalBusiness, Event where
  applicable).

**Voice & content**

- **FR-040**: All UI copy MUST use a warm, inclusive, hopeful tone in
  second person; exclusive religious jargon and corporate language MUST
  be avoided. CTAs MUST be specific and actionable (e.g., "Únete a
  nosotros este domingo"); generic CTAs ("Click here", "Ver más") MUST
  NOT ship.
- **FR-041**: The visual identity MUST follow the **Cálido y familiar**
  direction across every page: warm earth/wood tone palette, generous
  use of real-people photography (no stock-feeling imagery where
  avoidable), soft rounded component shapes (avoid hard square corners
  on cards/buttons), a friendly serif (titles) + humanist sans-serif
  (body) type pairing, and a conversational layout density (generous
  spacing, readable line-length, room for the eye to rest). All
  components MUST share a single token set (color, type, spacing, radius)
  defined in CSS custom properties; ad-hoc values MUST NOT appear in
  component styles.

### Key Entities *(content model)*

- **Service**: A recurring weekly gathering. Attributes: day, start
  time, name, language (English / Spanish / bilingual), optional
  description.
- **Sermon**: A published message. Attributes: title, date, preacher,
  series (optional), Bible book reference (optional), duration, media
  URL (video and/or audio), thumbnail, downloadable flag.
- **Event**: A scheduled occurrence. Attributes: title, image, start
  date/time, end date/time, location, description, registration link
  (optional), recurring flag.
- **Ministry**: A church-led group or area of service. Attributes:
  name, description, leader name, meeting schedule, optional photo.
- **Pastor / Leader**: A person on the leadership team. Attributes:
  full name, role, biography (long for lead pastor, short for grid),
  photo, optional personal verse or quote.
- **Album / Photo**: Photos grouped by album or event. Attributes:
  album title, photo file, caption, alt text.
- **DonationMethod**: A way to give. Attributes: method name, kind
  (`web-flow` | `handle`), action target (URL for web-flow; handle
  string for handle-based), accepted-categories list, display icon,
  optional category-deep-link template (for web-flow methods that
  support pre-selection).
- **ContactMessage**: A submission from the contact form. Attributes:
  name, email, phone (optional), message, source ministry (optional,
  used by "Quiero unirme" links), submission timestamp.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time visitor on a 375 px mobile viewport can find
  the next service time within 30 seconds of landing on Home, without
  visiting more than one additional page.
- **SC-002**: A first-time visitor can locate the church's physical
  address and a working map within 60 seconds.
- **SC-003**: A returning member can find and start playing the most
  recent sermon within 30 seconds of opening the site.
- **SC-004**: A donor can reach the donation handoff (external platform
  or embedded form) from any page in one tap on mobile.
- **SC-005**: The site passes WCAG 2.1 Level AA on every page when
  audited with an automated accessibility scanner; manual keyboard-only
  navigation reaches every interactive element with a visible focus
  state.
- **SC-006**: 100 % of pages have unique `<title>` and meta description,
  exactly one `<h1>`, and Schema.org markup where applicable, verified
  by a structured-data validator.
- **SC-007**: The site achieves a Lighthouse performance score of ≥ 90
  on mobile and a Lighthouse accessibility score of ≥ 95 on every page
  at launch.
- **SC-008**: The contact form delivers ≥ 99 % of legitimate
  submissions to the church's designated inbox over a 30-day window
  (measured against a synthetic test cadence).
- **SC-009**: ≥ 90 % of first-time mobile visitors who open the site
  for the first time successfully reach the Servicios y Horarios page
  in a usability test (measured on a sample of 10 unfamiliar users).
- **SC-010**: Every page renders all primary content without
  JavaScript enabled (progressive-enhancement check).

## Assumptions

The following assumptions were made where the brief did not specify and a
reasonable default exists. Any of these can be overridden via
`/speckit-clarify`.

- **Site language** *(confirmed 2026-05-02)*: Bilingual (English + Spanish)
  with **path-prefixed URLs** (`/en/...` and `/es/...`) and a header
  language switcher. Each page exists in both languages; the switcher
  preserves the user's current location across languages where possible.
- **Content management** *(confirmed 2026-05-02)*: Static site. All
  content (services, sermons, events, ministries, leaders, photos,
  bilingual copy) is maintained as **structured data files in Git**,
  edited by a technical maintainer, and published by pushing to the
  repository. **No CMS, no admin UI, no payment processing on the
  church's site**. The Donaciones page hands off to an external
  platform; the contact form uses a serverless function or a
  third-party form service for submission delivery.
- **Donations integration** *(confirmed 2026-05-02)*: Hybrid action
  cards per method. Web-flow methods (Tithe.ly, PayPal, etc.) deep-link
  to the platform; handle-based methods (Zelle, Venmo) expose the
  handle with copy-to-clipboard + brief instructions. **No payment
  processing on the church's site → no PCI scope.** The specific
  set of methods (and their handles/URLs) is delivered by the client.
- **Sermon hosting**: Sermon media is **hosted by the church's chosen
  third-party platform** (YouTube, SoundCloud, Spotify Podcasts, etc.)
  and embedded on the Sermones page. The site stores only metadata
  (title, date, preacher, etc.) and the external media URL.
- **Sermon archive scale** *(confirmed 2026-05-02)*: Launch archive is
  **20–100 sermons** with an expected **weekly publish cadence**.
  Pagination + 4-axis filtering (series / book / date / preacher) is
  sufficient at this scale. Full-text search and chunked metadata
  fetching are deferred until the archive grows past ~500 entries.
- **Live stream**: Live-stream embed (YouTube Live or Facebook Live)
  is **passive** — the player surfaces the church's existing stream
  URL and does not host or transcode video.
- **Form delivery**: The contact form **emails the church's designated
  inbox**; no ticketing system, CRM, or persistent message database is
  in v1 scope.
- **Newsletter / email marketing**: **Out of scope** for v1. Can be
  added later as an embed (e.g., Mailchimp form) or full integration.
- **Browsers**: Modern evergreen browsers (latest two versions of
  Chrome, Safari, Firefox, Edge) plus iOS Safari 15+ and Chrome on
  Android 10+. No IE11 support.
- **Hosting** *(confirmed 2026-05-02)*: Static deployment to Cloudflare
  via Git push (Cloudflare Pages or Workers Sites). No application
  server. The contact form uses a serverless/edge function (e.g.,
  Cloudflare Pages Functions / Workers) or a third-party form service
  for submission delivery.
- **Analytics & cookies**: A privacy-respecting analytics tool is
  acceptable; cookie-based tracking triggers a discreet cookie banner.
  If no analytics are configured, no banner is needed.
- **Domain & SSL**: A domain is registered and TLS is provisioned by
  the hosting provider — this is operations, not feature scope.
- **Real content**: All real-world content (church name, pastor bio,
  sermons, photos, donation credentials, etc.) is **delivered by the
  client** before launch. Until delivered, every such block ships as a
  visible placeholder (`<!-- PLACEHOLDER: ... -->`) per the
  constitution.
