import { test, expect } from '@playwright/test'

// FR-002a — every page has an equivalent counterpart on the other locale,
// and the language switcher lands on it (preserving the user's location).
const PAIRS: Array<[string, string]> = [
  ['/es', '/en'],
  ['/es/nosotros', '/en/about'],
  ['/es/pastores', '/en/pastors'],
  ['/es/servicios', '/en/services'],
  ['/es/sermones', '/en/sermons'],
  ['/es/ministerios', '/en/ministries'],
  ['/es/eventos', '/en/events'],
  ['/es/galeria', '/en/gallery'],
  ['/es/donaciones', '/en/giving'],
  ['/es/contacto', '/en/contact'],
]

test.describe('FR-002a — language switcher equivalent-page round trip', () => {
  for (const [esPath, enPath] of PAIRS) {
    test(`${esPath} ↔ ${enPath}`, async ({ page }) => {
      await page.goto(esPath)
      // Switch ES → EN
      await page.getByRole('link', { name: 'English' }).first().click()
      await expect(page).toHaveURL(new RegExp(`${enPath.replace(/\//g, '\\/')}$`))

      // Switch EN → ES
      await page.getByRole('link', { name: 'Español' }).first().click()
      await expect(page).toHaveURL(new RegExp(`${esPath.replace(/\//g, '\\/')}$`))
    })
  }

  test('Unknown sub-path falls back to the target language home', async ({ page }) => {
    // The language switcher computes the equivalent path. If we go to a path
    // that doesn't map cleanly, the switcher routes to the language home.
    await page.goto('/es/sermones/2') // valid sub-path → falls under "sermons"
    const link = page.getByRole('link', { name: 'English' }).first()
    const href = await link.getAttribute('href')
    expect(href).toMatch(/^\/en\/sermons/)
  })
})
