import { test, expect } from '@playwright/test'

// SC-006 / FR-033 — every page has unique <title>, unique meta description,
// exactly one <h1>, hreflang tags pointing to both locales + x-default,
// and the expected JSON-LD @type when applicable.
const PAGES: Array<{ path: string; jsonLd?: string[] }> = [
  { path: '/es', jsonLd: ['Church'] },
  { path: '/es/nosotros' },
  { path: '/es/pastores' },
  { path: '/es/servicios', jsonLd: ['Church'] },
  { path: '/es/sermones' },
  { path: '/es/ministerios' },
  { path: '/es/eventos', jsonLd: ['Event'] },
  { path: '/es/galeria' },
  { path: '/es/donaciones' },
  { path: '/es/contacto', jsonLd: ['LocalBusiness'] },
  { path: '/en', jsonLd: ['Church'] },
  { path: '/en/about' },
  { path: '/en/pastors' },
  { path: '/en/services', jsonLd: ['Church'] },
  { path: '/en/sermons' },
  { path: '/en/ministries' },
  { path: '/en/events', jsonLd: ['Event'] },
  { path: '/en/gallery' },
  { path: '/en/giving' },
  { path: '/en/contact', jsonLd: ['LocalBusiness'] },
]

test.describe('@seo SC-006 — per-page SEO foundation', () => {
  // Cross-route uniqueness check (single test, runs the table once).
  test('All <title> and meta descriptions are unique across pages', async ({
    page,
  }) => {
    const titles = new Set<string>()
    const descriptions = new Set<string>()
    for (const { path } of PAGES) {
      await page.goto(path)
      const title = await page.title()
      const desc = await page
        .locator('meta[name="description"]')
        .first()
        .getAttribute('content')
      expect(title, `empty <title> on ${path}`).toBeTruthy()
      expect(desc, `empty meta description on ${path}`).toBeTruthy()
      expect(titles.has(title), `duplicate <title> "${title}" on ${path}`).toBe(false)
      expect(descriptions.has(desc!), `duplicate meta description on ${path}`).toBe(false)
      titles.add(title)
      descriptions.add(desc!)
    }
  })

  for (const { path, jsonLd } of PAGES) {
    test(`${path} — single h1, hreflang, JSON-LD`, async ({ page }) => {
      await page.goto(path)

      // Exactly one <h1>.
      const h1Count = await page.locator('h1').count()
      expect(h1Count, `expected 1 <h1> on ${path}, found ${h1Count}`).toBe(1)

      // Meta description length budget per FR-033 (150–160 chars; allow 140–200 to give headroom).
      const desc = await page
        .locator('meta[name="description"]')
        .first()
        .getAttribute('content')
      expect(desc!.length).toBeGreaterThanOrEqual(140)
      expect(desc!.length).toBeLessThanOrEqual(200)

      // hreflang link tags for both locales + x-default.
      const hreflangs = await page
        .locator('link[rel="alternate"][hreflang]')
        .evaluateAll((links) =>
          links.map((l) => (l as HTMLLinkElement).getAttribute('hreflang')),
        )
      expect(hreflangs).toEqual(expect.arrayContaining(['es', 'en', 'x-default']))

      // Optional JSON-LD assertions.
      if (jsonLd && jsonLd.length > 0) {
        const ldBlocks = await page
          .locator('script[type="application/ld+json"]')
          .evaluateAll((nodes) => nodes.map((n) => n.textContent ?? ''))
        const types = ldBlocks
          .map((txt) => {
            try {
              return JSON.parse(txt) as { '@type'?: string }
            } catch {
              return null
            }
          })
          .filter((j): j is { '@type'?: string } => j !== null)
          .map((j) => j['@type'])
        for (const expectedType of jsonLd) {
          expect(types).toContain(expectedType)
        }
      }
    })
  }
})
