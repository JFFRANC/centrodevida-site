import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// Every public page route × locale. SC-005: zero critical/serious axe-core
// violations on any of them. If a new page is added, add it here too.
const ROUTES = [
  '/es',
  '/es/nosotros',
  '/es/pastores',
  '/es/servicios',
  '/es/sermones',
  '/es/ministerios',
  '/es/eventos',
  '/es/galeria',
  '/es/donaciones',
  '/es/contacto',
  '/en',
  '/en/about',
  '/en/pastors',
  '/en/services',
  '/en/sermons',
  '/en/ministries',
  '/en/events',
  '/en/gallery',
  '/en/giving',
  '/en/contact',
] as const

test.describe('@a11y SC-005 — every page passes WCAG 2.1 AA (axe-core)', () => {
  for (const route of ROUTES) {
    test(`${route}`, async ({ page }) => {
      await page.goto(route)
      // Wait for any client islands to mount so we don't false-positive on
      // missing aria during hydration.
      await page.waitForLoadState('networkidle')
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      const blocking = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      )
      expect(
        blocking,
        `axe-core blocking violations on ${route}:\n${JSON.stringify(blocking, null, 2)}`,
      ).toEqual([])
    })
  }
})
