import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('@US1 Home — first-time visitor (P1)', () => {
  test('mobile 375px — service times are reachable within 30 s, 1 extra page max (SC-001)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    const start = Date.now()
    await page.goto('/es/')

    // Land → see hero with CTA
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const cta = page.getByRole('link', { name: /Visítanos/ })
    await expect(cta).toBeVisible()

    // Tap CTA → /es/servicios → service times visible
    await cta.click()
    await expect(page).toHaveURL(/\/es\/servicios/)
    await expect(page.getByRole('heading', { level: 1, name: /Servicios y horarios/ })).toBeVisible()
    await expect(page.getByText('Domingo')).toBeVisible()

    const elapsed = Date.now() - start
    expect(elapsed).toBeLessThan(30_000)
  })

  test('Home renders the FR-010 section order', async ({ page }) => {
    await page.goto('/es/')
    // Check there are headings for each section in document order.
    const h2s = await page.getByRole('heading', { level: 2 }).allTextContents()
    expect(h2s.length).toBeGreaterThanOrEqual(4)
    // Welcome must come before Events, Events before Services, etc.
    const join = h2s.join(' | ').toLowerCase()
    const welcomeIdx = join.indexOf('bienven')
    const eventsIdx = join.indexOf('eventos')
    const servicesIdx = join.indexOf('servicios')
    const ministriesIdx = join.indexOf('ministerios')
    expect(welcomeIdx).toBeGreaterThanOrEqual(0)
    expect(eventsIdx).toBeGreaterThan(welcomeIdx)
    expect(servicesIdx).toBeGreaterThan(eventsIdx)
    expect(ministriesIdx).toBeGreaterThan(servicesIdx)
  })

  test('Home passes axe-core (no critical/serious violations)', async ({ page }) => {
    await page.goto('/es/')
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    const blocking = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    )
    expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([])
  })

  test('Footer surfaces address and a working email link', async ({ page }) => {
    await page.goto('/es/')
    const footer = page.getByRole('contentinfo')
    await expect(footer).toContainText('Brenham')
    await expect(footer.getByRole('link', { name: /@/ }).first()).toHaveAttribute(
      'href',
      /^mailto:/,
    )
  })
})
