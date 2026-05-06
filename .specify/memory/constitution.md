<!--
SYNC IMPACT REPORT
==================
Version change: (uninitialized template) → 1.0.0
Bump rationale: Initial ratification of project constitution. All placeholder
tokens replaced with concrete principles, sections, and governance derived
from the church website definition supplied by the project sponsor.

Modified principles (initial set, no renames):
  - I. Mobile-First Responsive Design (NON-NEGOTIABLE)
  - II. Accessibility WCAG 2.1 AA (NON-NEGOTIABLE)
  - III. Performance & Progressive Enhancement
  - IV. Semantic SEO Foundation
  - V. Warm, Inclusive Voice & Brand Coherence

Added sections:
  - Mandatory Constraints & Restrictions
  - Development Workflow & Delivery Standards
  - Governance

Removed sections: none (initial version)

Templates requiring updates:
  - .specify/templates/plan-template.md ✅ compatible (Constitution Check
    section already references this file; no edits required)
  - .specify/templates/spec-template.md ✅ compatible (no constitution-driven
    mandatory sections affected)
  - .specify/templates/tasks-template.md ✅ compatible (task categories are
    project-agnostic; principle-driven tasks (a11y, perf, SEO) fit existing
    Setup/Foundational/User Story phases without schema changes)

Deferred items / TODOs:
  - TODO(CHURCH_OFFICIAL_NAME): Confirm whether project directory
    "centrodevida" maps to "Centro de Vida" as the canonical church name,
    or if a different official name applies. The constitution refers to the
    site by project name; canonical church identity (denomination, mission,
    visual palette) is captured in the website content, not here.
-->

# Centro de Vida Website Constitution

This constitution governs the design, build, and ongoing maintenance of the
public website for the Centro de Vida christian church (Brenham, Texas). It
binds every contributor — designer, developer, copywriter, AI agent, or
reviewer — to a shared set of non‑negotiable principles, constraints, and
delivery standards. Where this document conflicts with personal preference,
this document wins.

## Core Principles

### I. Mobile-First Responsive Design (NON-NEGOTIABLE)

Every page MUST be designed and implemented starting from a 375px viewport
(iPhone SE baseline) and scale upward. Required breakpoints: 375 / 768 /
1024 / 1280 px. The mobile navigation MUST be a fully functional hamburger
menu that closes on link activation. Body text MUST never render below 16px
on mobile. Interactive targets (buttons, links, form controls) MUST present
a minimum hit area of 44×44 px with generous spacing. Images MUST use
`srcset` or equivalent responsive techniques so devices receive
appropriately sized assets.

**Rationale**: The congregation and visitors reach the site predominantly
from phones; a desktop-first compromise has historically degraded the
experience for the majority of real users.

### II. Accessibility WCAG 2.1 AA (NON-NEGOTIABLE)

The site MUST meet WCAG 2.1 Level AA at minimum. Specifically: HTML MUST be
semantic (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`,
`<aside>`, `<footer>` used per their meaning); icons and text-less buttons
MUST carry `aria-label`; color contrast MUST be ≥ 4.5:1 for body text and
≥ 3:1 for large text; focus state MUST be visibly distinct on every
interactive element; every `<img>` MUST have descriptive `alt` text; videos
MUST support captions where caption tracks exist.

**Rationale**: A church site exists to welcome — excluding users with
visual, motor, or cognitive impairments contradicts the mission. AA is the
floor, not the ceiling.

### III. Performance & Progressive Enhancement

Pages MUST remain functional with JavaScript disabled (progressive
enhancement). Images outside the initial viewport MUST use lazy loading.
External fonts and scripts MUST be justified — if a result can be achieved
with native CSS or a smaller dependency, the lighter option wins. Heavy
client-side frameworks MUST NOT be introduced without an explicit
justification recorded in the implementation plan's Complexity Tracking
table.

**Rationale**: Visitors on rural Texas mobile data and older devices are
part of the audience. Speed is a hospitality decision.

### IV. Semantic SEO Foundation

Every page MUST have a unique, descriptive `<title>` and a unique
`<meta name="description">` (150–160 chars). Each page MUST contain
exactly one `<h1>` and a correct heading hierarchy (h1 → h2 → h3, no skips
upward). URLs MUST be human-readable and stable (`/nosotros`, `/sermones`,
`/eventos`, `/contacto`). Open Graph tags MUST be present for shareable
pages. Schema.org structured data MUST be applied where applicable
(`Church`, `LocalBusiness`, `Event`).

**Rationale**: Most newcomers find the church via search. SEO is built into
the structure on day one or it is not built at all.

### V. Warm, Inclusive Voice & Brand Coherence

All copy MUST use a warm, inclusive, hopeful tone in second person
(`tú`/`ustedes` per content language). Exclusive religious jargon, elite
language, or terms that alienate non-believers MUST be avoided. Calls to
action MUST be specific and actionable (e.g., "Únete a nosotros este
domingo"); generic CTAs like "Click here" or "Ver más" MUST NOT ship.
Visual identity (institutional colors, typography, photography style) MUST
be consistent across every page; the institutional palette and type system
MUST be encoded as CSS custom properties and reused — no ad-hoc color or
font values in component styles.

**Rationale**: The site is a digital extension of the congregation's
hospitality. Tone, color, and language coherence make the welcome feel
real.

## Mandatory Constraints & Restrictions

The following are hard prohibitions. Any pull request that violates them
MUST be rejected at review:

- No third-party library or framework may be introduced without explicit
  mention in the plan and a written justification in Complexity Tracking.
- No real contact data (phone, email, address, donation account, pastor
  bio) may be hard-coded. Use placeholders marked with
  `<!-- PLACEHOLDER: ... -->` until the client supplies final content.
- No copyrighted imagery. Use only free-license sources or the approved
  placeholder services (`picsum.photos`, `i.pravatar.cc`) until real
  client photography is delivered.
- No backend dependency may be introduced silently — any feature requiring
  server-side execution MUST declare its server requirements in the plan.
- No `<img>` may ship without an `alt` attribute that describes the real
  expected content.
- No color combination may ship that fails the contrast ratios in
  Principle II.
- No navigation link may point to `#` or a 404 in production. Stub links
  MUST be flagged in the implementation plan as deferred.
- No `<table>` element for layout — tables are for tabular data only.
- No analytics, tracking, or third-party cookies without a corresponding
  cookie banner and an updated privacy notice.

## Development Workflow & Delivery Standards

Work on this site MUST follow this delivery sequence:

1. **File tree first** — before writing any code for a feature or page,
   the implementation plan MUST publish the complete project file tree so
   reviewers can validate structure.
2. **Global styles second** — CSS custom properties (colors, typography,
   spacing scale, breakpoints), reset/normalize, and shared component
   styles (navbar, footer, buttons, forms) MUST be in place before page
   work begins.
3. **One page at a time** — pages MUST be delivered individually, in the
   order defined by the website information architecture (Home →
   Nosotros → Pastores → Servicios → Sermones → Ministerios → Eventos →
   Galería → Donaciones → Contacto). Each page delivery MUST include its
   semantic HTML, page-specific CSS, required JavaScript, and inline
   placeholder comments. Reviewers MUST sign off on each page before the
   next one starts.
4. **Final handoff checklist** — at completion, the team MUST publish a
   replacement checklist enumerating every placeholder (texts, images,
   links, donation credentials) the client must swap in.

Forms MUST validate inline with clear error messages, MUST use explicit
`<label>` elements (placeholder is not a substitute), MUST include a
honeypot or equivalent anti-spam field at minimum, and MUST display a
visible confirmation on successful submission.

The header, footer, and a persistent quick-donation affordance are global
components — changes to them MUST be reviewed against every page they
appear on.

## Governance

This constitution supersedes any contributor's personal preference,
default agent behavior, or ad-hoc team practice. Where it conflicts with
client direction, the client's direction prevails for content choices but
NEVER for the principles in Sections "Core Principles" and "Mandatory
Constraints & Restrictions" — those exist to protect the user (the
visitor) and may only be amended through the procedure below.

**Amendment procedure**: Proposed amendments MUST be opened as a pull
request that (a) edits this file, (b) updates the version line per the
versioning policy below, (c) updates `LAST_AMENDED_DATE`, (d) lists
affected templates and downstream artifacts, and (e) is approved by the
project sponsor. Amendments take effect when merged.

**Versioning policy** (semantic):

- **MAJOR** — a principle is removed, redefined incompatibly, or a
  governance rule is reversed.
- **MINOR** — a new principle, mandatory constraint, or workflow phase
  is added; existing guidance is materially expanded.
- **PATCH** — wording, typo, clarification, or non-semantic refinement.

**Compliance review**: Every pull request description MUST include a brief
"Constitution Check" line confirming the change does not violate the
principles above, or — if it does — referencing the Complexity Tracking
entry that justifies the deviation. Reviewers MUST block merges that lack
this line.

**Runtime guidance**: Day-to-day implementation guidance lives in
`CLAUDE.md` and the relevant feature plan under `specs/`. This
constitution defines the rules; those documents define the current task.

**Version**: 1.0.0 | **Ratified**: 2026-05-02 | **Last Amended**: 2026-05-02
