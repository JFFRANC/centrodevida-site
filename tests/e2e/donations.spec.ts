import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const ALL_ROUTES = [
  '/es/',
  '/es/servicios',
  '/es/sermones',
  '/es/contacto',
  '/en/',
  '/en/services',
  '/en/sermons',
  '/en/contact',
] as const

test.describe('@US3 Donaciones (P3)', () => {
  test('SC-004 — floating donate is reachable in one tap from every page on mobile', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    for (const route of ALL_ROUTES) {
      await page.goto(route)
      const fab = page.getByRole('link', { name: /Donar a la iglesia|Give to the church/ })
      await expect(fab, `Floating donate missing on ${route}`).toBeVisible()
      const targetIsGiving =
        route.startsWith('/es') ? '/es/donaciones' : '/en/giving'
      const href = await fab.getAttribute('href')
      expect(href).toBe(targetIsGiving)
    }
  })

  test('Floating donate is hidden ON the giving page itself', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/es/donaciones')
    const fab = page.getByRole('link', { name: /Donar a la iglesia/ })
    await expect(fab).toHaveCount(0)
  })

  test('Web-flow card opens the platform URL in a new tab', async ({ page }) => {
    await page.goto('/es/donaciones')
    const card = page.locator('article', { hasText: 'Tithe.ly' }).first()
    const link = card.getByRole('link', { name: /Donar ahora/ })
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', /noopener/)
    const href = await link.getAttribute('href')
    expect(href).toMatch(/^https?:\/\//)
  })

  test('Handle card exposes the verbatim handle + working copy button', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/es/donaciones')
    const card = page.locator('article', { hasText: 'Zelle' }).first()
    await expect(card.getByText(/donations@example/)).toBeVisible()
    await card.getByRole('button', { name: /Copiar/ }).click()
    // After click, the visible label flips to the copied state.
    await expect(card.getByRole('button', { name: /Copiado/ })).toBeVisible()
    // And the clipboard now holds the handle (when permissions allow).
    const clip = await page.evaluate(() => navigator.clipboard.readText())
    expect(clip).toContain('@example')
  })

  test('Category legend renders all 4 categories', async ({ page }) => {
    await page.goto('/es/donaciones')
    await expect(page.getByRole('heading', { name: /Categorías de ofrenda/ })).toBeVisible()
    for (const label of ['Diezmo', 'Ofrenda general', 'Misiones', 'Proyectos especiales']) {
      await expect(page.getByText(label).first()).toBeVisible()
    }
  })

  test('Donaciones passes axe-core', async ({ page }) => {
    await page.goto('/es/donaciones')
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    const blocking = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    )
    expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([])
  })
})
