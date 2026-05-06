# Quickstart — Church Website Local Dev & First Publish

This is the developer-facing fast path: clone, run, see the site, ship a
change. It assumes Node 20 LTS and a working `git` on Windows / macOS /
Linux.

## 1. Prereqs

- **Node 20 LTS** (`node -v` should print `v20.x`)
- **pnpm** (or npm; commands below show pnpm — substitute as needed)
- A **Cloudflare account** with a Pages project ready (only needed for
  deploys; local dev does not require it)
- For end-to-end tests: **Playwright browsers**
  (`pnpm exec playwright install --with-deps`)

## 2. First-time setup

```bash
# from the repo root
pnpm install
pnpm exec playwright install --with-deps   # one-time browser download
cp .env.example .env                        # fill in CHURCH_INBOX_EMAIL etc.
```

`.env` is git-ignored. The variables that matter for local dev:

| Var | Used by | Example |
|---|---|---|
| `CHURCH_INBOX_EMAIL` | Contact form function | `info@example.invalid` |
| `EMAIL_PROVIDER_API_KEY` | Contact form function | (leave blank locally — mocked) |
| `PUBLIC_SITE_URL` | Sitemap, OG tags | `http://localhost:4321` |
| `PUBLIC_DEFAULT_LOCALE` | Root redirect | `es` |

## 3. Daily loop

```bash
pnpm dev          # Astro dev server at http://localhost:4321
                  # Visit /es/ or /en/ — '/' redirects to your default locale
```

Edit any `.astro` / `.tsx` / `.md` / `.json` file and the dev server
hot-reloads. Content collection schema errors surface as overlay
messages in the browser.

### Adding a sermon

1. Drop a Markdown file into `src/content/sermons/es/<slug>.md`
   (and a paired `en/` file if a translation exists).
2. Frontmatter MUST validate against `Sermon` (see `data-model.md` §2).
   The build will fail loudly otherwise.
3. The dev server picks it up immediately. The Sermones index will
   re-paginate; the filter island will pick up the new entry on next
   page load.

### Adding an event / ministry / leader / album

Same pattern — drop a file into the matching `src/content/<collection>/`
subtree. See `data-model.md` for the schema.

### Adding or renaming a page

1. Add the route file under `src/pages/es/<slug>.astro` and
   `src/pages/en/<slug>.astro`.
2. Add the slug pair to `src/i18n/routes.ts` so the language switcher
   knows the equivalent.
3. Add the nav label to `src/i18n/ui.ts`.

## 4. Running the gates

These are the same gates CI runs. Run them before opening a PR.

```bash
pnpm lint                 # ESLint + jsx-a11y + the no-raw-color rule
pnpm typecheck            # tsc --noEmit + Astro's content type generation
pnpm test:unit            # Vitest — i18n, content, seo helpers
pnpm test:e2e             # Playwright — full e2e suite incl. axe-core scans
pnpm test:e2e:nojs        # Playwright run with JS disabled (SC-010)
pnpm test:lighthouse      # Lighthouse CI against pnpm build output
```

`pnpm verify` runs all of the above in sequence. CI runs the same
chain — green local → green CI is the rule.

## 5. Building & previewing the production output

```bash
pnpm build                # Generates ./dist + sitemap.xml + sermon index JSON
pnpm preview              # Serves ./dist on http://localhost:4321 (no HMR)
```

The `dist/` output is the deploy artifact — it contains static HTML for
all 20 routes, optimized images, the sitemap, and the per-locale sermon
filter index JSON.

## 6. Deploying

Deploys are **Git-driven**:

- **`master` branch** → production (`<domain>.pages.dev` and the church's
  custom domain once configured)
- **Any other branch** → preview deploy at
  `<branch>.<project>.pages.dev` (Cloudflare Pages auto-creates these)

Push, wait for the Cloudflare Pages build (~30–60 s for the static
build), open the preview URL, eyeball it, then merge to `master`.

The `functions/` directory ships alongside `dist/` and is bundled as a
Cloudflare Pages Function (per Cloudflare's convention).

## 7. Real-content swap-in checklist

Before launch, every placeholder must be replaced. Run:

```bash
pnpm placeholders         # Lists every file containing a [PLACEHOLDER] string
                          # or an example.invalid URL or a picsum.photos / pravatar URL
```

This produces a concrete checklist (ordered by collection then file)
that the client uses to sign off on real content. The constitution's
mandated handoff checklist (Workflow §4) is exactly this output piped
into the launch document.

## 8. Constitution-gated PR checklist

Every PR description must include:

- [ ] **Constitution Check**: confirm the change does not violate any
      principle in `.specify/memory/constitution.md`. If it does,
      reference the Complexity Tracking row in `plan.md` that justifies
      the deviation.
- [ ] `pnpm verify` passes locally
- [ ] If touching content: `pnpm placeholders` output reviewed (no new
      placeholders introduced unintentionally)
- [ ] If touching pages or layouts: Lighthouse local run on the affected
      pages — perf ≥ 90 and a11y ≥ 95

The reviewer blocks merges that lack the Constitution Check line, per
the constitution's Compliance review rule.

## 9. Where things live (quick map)

| Need to… | Look at |
|---|---|
| Change a color or font | `tailwind.config.mjs` |
| Add a translated UI string | `src/i18n/ui.ts` |
| Change a route slug | `src/i18n/routes.ts` + the `pages/` files |
| Edit a page's prose | `src/content/pages/<lang>/<id>.mdx` |
| Add a sermon | `src/content/sermons/<lang>/<slug>.md` |
| Edit the church's address / phone / socials | `src/content/site/info.json` |
| Tweak the donation card behavior | `src/components/donations/` |
| Modify the contact form | `src/components/contact/ContactForm.tsx` + `functions/api/contact.ts` |
| Adjust the language-switcher mapping | `src/i18n/routes.ts` |
| Add a new global token (radius, shadow) | `tailwind.config.mjs` (NOT inline styles) |

## 10. Troubleshooting

**Build fails with a content schema error** → the offending file's path
and the failing field are printed. Open `data-model.md` for that
collection's schema.

**Language switcher links to the wrong page** → `src/i18n/routes.ts` is
out of sync. Both locales must list the same logical key.

**Lighthouse perf below 90** → check the page for newly-added third-
party embeds that bypassed the `LazyEmbed.astro` wrapper. They are the
usual culprit.

**axe-core fails on a page** → run `pnpm test:e2e --headed
--grep "<page name>"` to see the failing rule and the offending
element. Fix at the component level so other pages benefit.

**Honeypot gets filled by a real user** → unlikely (the field is hidden
visually and `tabindex="-1"`); investigate browser autofill behavior.
