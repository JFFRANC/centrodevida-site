# Phase 1 — Data Model

This file defines the typed content model for the church website. All
content lives under `src/content/` as Astro Content Collections; the
schemas below are encoded once in `src/content/config.ts` using Zod, and
Astro auto-generates TypeScript types for consumption in pages and
components.

Validation runs at build time. Any frontmatter or JSON file that does
not conform to its schema fails the build before deploy — there is no
runtime path that can ship a malformed entry.

## Conventions

- **Locale**: every translatable entry exists once per locale at
  `src/content/<collection>/<locale>/<slug>.<ext>`. Pairs are linked by a
  shared `id` field in frontmatter so the language switcher can find
  the equivalent entry across locales.
- **Slug**: `<slug>` matches the URL slug used by the page that renders
  the entry (Spanish slugs in `es/`, English in `en/`).
- **Dates**: ISO 8601 (`YYYY-MM-DD` or full `YYYY-MM-DDTHH:mm:ssZ`).
- **External URLs**: validated by `z.string().url()`.
- **Optional fields** are either marked `.optional()` or given an
  explicit default — never both.

## Collections

### 1. `services` — Weekly worship services

JSON entries; one per service. Used by the Servicios y Horarios page
(FR-013) and the Home page service times block (FR-010).

```ts
const ServiceLanguage = z.enum(['en', 'es', 'bilingual']);

const Service = z.object({
  id: z.string(),                     // shared across locale variants
  dayOfWeek: z.enum(['sunday', 'monday', 'tuesday', 'wednesday',
                     'thursday', 'friday', 'saturday']),
  startTime: z.string()               // 'HH:mm' 24h
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  endTime: z.string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional(),
  name: z.string().min(1),            // "Worship Service" / "Servicio dominical"
  language: ServiceLanguage,
  description: z.string().optional(),
  order: z.number().int().nonnegative(),  // sort key for display
});
```

**Validation rules**: `endTime` (when present) MUST be later than
`startTime`. The same `id` MUST appear in both locales when bilingual
copy is published.

---

### 2. `sermons` — Sermon archive

MDX (Markdown + optional embeds) per sermon. Frontmatter typed below.
Used by the Sermones index + paginated archive (FR-014) and the latest-
sermon block on Home if added.

```ts
const SermonMediaKind = z.enum(['video', 'audio']);

const Sermon = z.object({
  id: z.string(),
  title: z.string().min(1),
  date: z.coerce.date(),              // Date the sermon was delivered
  preacher: z.string().min(1),
  series: z.string().optional(),
  bibleBook: z.string().optional(),   // e.g. "Romanos", canonicalized
  bibleReference: z.string().optional(),  // e.g. "Romanos 8:28-39"
  durationSeconds: z.number().int().positive(),
  mediaKind: SermonMediaKind,
  mediaUrl: z.string().url(),         // YouTube / SoundCloud / Spotify URL
  thumbnailUrl: z.string().url().optional(),
  downloadUrl: z.string().url().optional(),
  language: z.enum(['en', 'es']),     // language of the sermon itself
  draft: z.boolean().default(false),
});
```

**Validation rules**: `date` MUST NOT be in the future at build time
(prevents accidentally publishing an unrecorded message). `mediaUrl`
host MUST match one of the embed-supported domains
(`youtube.com`, `youtu.be`, `soundcloud.com`, `spotify.com`,
`open.spotify.com`); enforced via a `.refine()` on the schema. If
`draft: true`, the build excludes the entry from production output.

**Derived data**: At build time, `lib/content.ts` produces a flattened
filter index `public/sermons-index.<lang>.json` with shape
`Array<{ id, slug, date, preacher, series, bibleBook }>` — consumed by
the `SermonFilters.tsx` island so it doesn't have to load every full
sermon body to filter.

---

### 3. `events` — One-off and recurring church events

MDX per event. Used by the Eventos page (FR-016) and the Home upcoming-
events strip (FR-010).

```ts
const Event = z.object({
  id: z.string(),
  title: z.string().min(1),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date().optional(),
  location: z.string().min(1),
  imageUrl: z.string().url().optional(),
  imageAlt: z.string().optional(),    // required when imageUrl present (refine)
  shortDescription: z.string().max(280),
  registrationUrl: z.string().url().optional(),
  recurring: z.boolean().default(false),  // true → also surfaced under "Eventos anuales"
  recurringNote: z.string().optional(),   // e.g. "Cada año en Semana Santa"
  draft: z.boolean().default(false),
});
```

**Validation rules**: `endsAt` (when present) MUST be after `startsAt`.
If `imageUrl` is present, `imageAlt` is required (refine). If
`recurring: true`, `recurringNote` is required (refine).

---

### 4. `ministries` — Church ministries

Markdown per ministry. Body is the long description; frontmatter holds
the structured fields. Used by the Ministerios page (FR-015) and the
Home ministries summary (FR-010).

```ts
const Ministry = z.object({
  id: z.string(),
  name: z.string().min(1),
  shortDescription: z.string().max(160),  // for Home summary card
  leaderName: z.string().min(1),
  meetingSchedule: z.string().min(1),     // free-form: "Domingos 6:00 PM en el salón principal"
  iconKey: z.string().optional(),         // matches an entry in components/icons.ts
  imageUrl: z.string().url().optional(),
  imageAlt: z.string().optional(),        // required when imageUrl present (refine)
  contactPrefillKey: z.string().min(1),   // value used in ?ministry=<key> on the JoinCTA link
  order: z.number().int().nonnegative(),
  active: z.boolean().default(true),      // false → not rendered, kept for archive
});
```

**Validation rules**: `contactPrefillKey` MUST be unique across the
collection (cross-entry validation in `config.ts`). `imageAlt` required
when `imageUrl` present.

---

### 5. `leaders` — Pastors and leadership team

Markdown per leader. Body is the biography; frontmatter holds metadata.
Used by the Nuestros Pastores page (FR-012).

```ts
const Leader = z.object({
  id: z.string(),
  fullName: z.string().min(1),
  role: z.string().min(1),              // "Pastor principal", "Pastora de niños", etc.
  isLeadPastor: z.boolean().default(false),
  photoUrl: z.string().url(),
  photoAlt: z.string().min(1),
  personalVerse: z.string().optional(),
  personalVerseReference: z.string().optional(),  // required when personalVerse present (refine)
  order: z.number().int().nonnegative(),
});
```

**Validation rules**: At most one leader across both locales may have
`isLeadPastor: true` (cross-entry validation). `photoAlt` is mandatory
(constitution: no img without descriptive alt). If `personalVerse` is
set, `personalVerseReference` is required (refine).

---

### 6. `donation-methods` — Ways to give

JSON per method. Used by the Donaciones page (FR-018, FR-018a, FR-018b).
The schema is a **discriminated union** on `kind` so each card shape is
strictly typed.

```ts
const DonationCategory = z.enum([
  'tithe',          // diezmo
  'general',        // ofrenda general
  'missions',       // misiones
  'special',        // proyectos especiales
]);

const WebFlowMethod = z.object({
  id: z.string(),
  kind: z.literal('web-flow'),
  name: z.string().min(1),                      // "Tithe.ly", "PayPal"
  iconKey: z.string(),
  url: z.string().url(),                        // primary giving URL
  categoryDeepLinks: z.record(
    DonationCategory,
    z.string().url()
  ).optional(),
  acceptedCategories: z.array(DonationCategory).nonempty(),
  order: z.number().int().nonnegative(),
});

const HandleMethod = z.object({
  id: z.string(),
  kind: z.literal('handle'),
  name: z.string().min(1),                      // "Zelle", "Venmo"
  iconKey: z.string(),
  handle: z.string().min(1),                    // "donations@example.org" or "@churchname"
  instructionsKey: z.string().min(1),           // i18n key for the 1–2 sentence instructions
  acceptedCategories: z.array(DonationCategory).nonempty(),
  order: z.number().int().nonnegative(),
});

const DonationMethod = z.discriminatedUnion('kind', [WebFlowMethod, HandleMethod]);
```

**Validation rules**: `id` unique within the collection. For
`WebFlowMethod`, every key in `categoryDeepLinks` (when present) MUST
also appear in `acceptedCategories` (refine). For `HandleMethod`,
`instructionsKey` MUST resolve in both `src/i18n/ui.ts` locale tables
(post-build check in `tests/unit/content.test.ts`).

---

### 7. `albums` — Gallery albums

JSON per album. Each album points to a folder of optimized images
under `public/gallery/<albumSlug>/`. Used by the Galería page (FR-017).

```ts
const Photo = z.object({
  file: z.string().min(1),            // filename relative to album folder
  alt: z.string().min(1),             // mandatory descriptive alt
  caption: z.string().optional(),
});

const Album = z.object({
  id: z.string(),
  title: z.string().min(1),
  date: z.coerce.date().optional(),
  description: z.string().optional(),
  coverPhoto: z.string().min(1),      // filename of the cover (must exist in `photos`)
  photos: z.array(Photo).min(1),
  order: z.number().int().nonnegative(),
});
```

**Validation rules**: `coverPhoto` MUST match one of `photos[i].file`
(refine). Filenames in `photos` MUST be unique within the album.

---

### 8. `pages` — Long-form page copy

MDX per page section. This collection holds the pieces of body copy
that aren't structured data — the Home welcome paragraph, the Nosotros
history narrative, mission, vision, values, faith statement, the
Servicios y Horarios "qué esperar" guide, the Donaciones stewardship
intro and transparency note. Used to keep prose out of `.astro`
components so non-developers (with help) can edit text.

```ts
const PageBlock = z.object({
  id: z.string(),                     // e.g. 'home.welcome', 'about.history', 'donations.transparency'
  title: z.string().optional(),       // optional sub-heading
  // body is the MDX content
});
```

**Validation rules**: `id` MUST appear in both locale folders (build
fails if a translation is missing).

---

### 9. `site` — Single-entry site information

Singleton JSON file at `src/content/site/info.json`. Holds the
non-translatable contact data (or per-locale where needed) used in the
footer (FR-006), Contacto page (FR-019), and JSON-LD blocks (FR-033).

```ts
const SocialLink = z.object({
  platform: z.enum(['facebook', 'instagram', 'youtube', 'tiktok',
                    'twitter', 'whatsapp', 'spotify']),
  url: z.string().url(),
  label: z.string().min(1),           // for aria-label
});

const SiteInfo = z.object({
  churchName: z.string().min(1),
  tagline: z.object({ en: z.string(), es: z.string() }),
  address: z.object({
    streetLines: z.array(z.string()).nonempty(),
    city: z.string(),
    region: z.string(),               // 'TX'
    postalCode: z.string(),
    country: z.string(),              // 'US'
  }),
  geo: z.object({
    latitude: z.number(),
    longitude: z.number(),
  }).optional(),                      // used by JSON-LD + map static placeholder
  phone: z.string().min(1),
  email: z.string().email(),
  officeHours: z.object({ en: z.string(), es: z.string() }).optional(),
  socialLinks: z.array(SocialLink),
  liveStreamUrl: z.string().url().optional(),     // YouTube Live / Facebook Live
  primaryDonationUrl: z.string().url().optional(),// for the floating donate button shortcut
});
```

**Validation rules**: `email`, every `socialLinks[i].url`, and
optional URL fields validated as proper URLs/emails. Until the client
delivers real values, every string field ships with a `<!-- PLACEHOLDER -->`-
flagged value (see Operational note below).

---

### 10. `contactMessages` — NOT a content collection

`ContactMessage` from the spec is **not** stored in a content collection
because the spec mandates "no persistent message database" (Assumption:
Form delivery). The Cloudflare Pages Function emails messages to the
church inbox and does not persist them. Defined here only for
completeness — the Zod schema is reused in:

- `ContactForm.tsx` (client validation)
- `functions/api/contact.ts` (server validation)

```ts
export const ContactMessage = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().email().max(254),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().min(10).max(4000),
  ministryKey: z.string().trim().max(60).optional(),  // pre-filled from Ministerios CTA
  // Honeypot — must be empty. Client never fills it; bots usually do.
  website: z.string().max(0).optional(),
});
```

See `contracts/contact-form.md` for the full request/response shape.

## Cross-collection invariants

These constraints are validated by a custom Vitest suite
(`tests/unit/content.test.ts`) that runs against the built content:

- **Every `id` paired across locales**: For collections with bilingual
  variants (`sermons`, `events`, `ministries`, `leaders`, `pages`,
  `services`), every `id` published in `es/` MUST also exist in `en/`
  (and vice versa). Build fails otherwise. Exception: a sermon may be
  published in only one language if the recording exists in only that
  language — captured by the sermon's own `language` field.
- **Single lead pastor**: At most one `leaders` entry per locale has
  `isLeadPastor: true`.
- **Unique `contactPrefillKey`** across `ministries`.
- **Donation method category coverage**: Across the
  `donation-methods` collection, every `DonationCategory` value MUST
  be supported by at least one method (warning, not error — the church
  may legitimately not yet accept "missions" online).
- **Site singleton present**: `src/content/site/info.json` MUST exist
  and validate against `SiteInfo` (build fails if missing).

## Operational note — placeholder convention

All content files committed initially carry placeholder values matching
the constitution:

- Strings: prefixed with `[PLACEHOLDER] ` so review and `grep` are easy.
- URLs: `https://example.invalid/...` (deliberately invalid TLD so
  link-check catches them before launch).
- Photos: `picsum.photos` for stock and `i.pravatar.cc` for people.

A pre-launch checklist (generated as part of `quickstart.md`'s "Real
content swap-in" section) enumerates every placeholder field by
collection and entry — this is the constitution's mandated handoff
checklist.
